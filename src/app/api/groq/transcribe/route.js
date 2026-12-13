import { NextResponse } from "next/server";
import { checkRateLimit, verifySameOrigin } from "@lib/api-guard";

const MAX_VOICE_BYTES = 10 * 1024 * 1024; // 10 MB cap for short voice commands
const ALLOWED_AUDIO_MIME_PREFIXES = [
  "audio/webm",
  "audio/wav",
  "audio/wave",
  "audio/x-wav",
  "audio/mpeg",
  "audio/mp3",
  "audio/mp4",
  "audio/ogg",
  "audio/flac",
];

export async function POST(req) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Cross-origin requests are not permitted." }, { status: 403 });
  }

  const rate = checkRateLimit(req, { key: "groq-transcribe", limit: 10, windowMs: 60_000 });
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many transcription requests. Please wait a moment." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
    );
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Siri is not configured yet." }, { status: 503 });
  }

  try {
    const incoming = await req.formData();
    const file = incoming.get("file");
    if (!(file instanceof File) || !file.size || file.size > MAX_VOICE_BYTES) {
      return NextResponse.json(
        { error: "The recording is empty or exceeds the 10 MB limit." },
        { status: 400 },
      );
    }
    const mimeType = (file.type || "").toLowerCase();
    if (
      mimeType &&
      !ALLOWED_AUDIO_MIME_PREFIXES.some((prefix) => mimeType.startsWith(prefix))
    ) {
      return NextResponse.json(
        { error: "Unsupported audio format. Please record a standard audio clip." },
        { status: 415 },
      );
    }

    const formData = new FormData();
    formData.append("file", file);
    // Translate/transcribe voice commands into clean English text.
    formData.append("model", "whisper-large-v3");
    formData.append("response_format", "verbose_json");

    const response = await fetch("https://api.groq.com/openai/v1/audio/translations", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
      body: formData,
      signal: AbortSignal.timeout(20000),
    });

    if (!response.ok) {
      return NextResponse.json(
        {
          error:
            response.status === 429
              ? "Siri has reached the transcription limit. Please try again shortly."
              : "Siri could not understand that recording. Please try again.",
        },
        { status: response.status },
      );
    }

    const data = await response.json();
    const text = typeof data.text === "string" ? data.text.trim() : "";
    const onlySilence =
      Array.isArray(data.segments) &&
      data.segments.length > 0 &&
      data.segments.every((segment) => segment.no_speech_prob >= 0.8);

    if (!text || onlySilence) {
      return NextResponse.json(
        {
          error: "I couldn't clearly hear your voice. Please speak again near the microphone.",
        },
        { status: 422 },
      );
    }

    return NextResponse.json({ text });
  } catch (error) {
    console.error("Siri transcription failed:", error);
    return NextResponse.json(
      { error: "Siri could not transcribe the recording." },
      { status: 502 },
    );
  }
}
