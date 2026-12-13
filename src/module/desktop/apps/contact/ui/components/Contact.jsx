import React, { useState, useEffect } from "react";
import WindowControls from "@components/WindowControls";
import windowWrapper from "@hoc/windowWrapper";
import useWindowsStore from "@store/window";
import { Globe } from "lucide-react";
import { EMAIL, PHONE } from "@constants";
import ContactCard from "./ContactCard";
import ContactList from "./ContactList";
import ContactAboutModal from "./ContactAboutModal";

const Contact = () => {
  const { windows, setWindowData } = useWindowsStore();
  const [showAbout, setShowAbout] = useState(false);
  const [redirectSocial, setRedirectSocial] = useState(null);

  useEffect(() => {
    if (windows.contact?.data?.openAbout) {
      setShowAbout(true);
      setWindowData("contact", { ...windows.contact.data, openAbout: false });
    }
  }, [windows.contact?.data?.openAbout, windows.contact?.data, setWindowData]);

  const [copied, setCopied] = useState("");
  const [formState, setFormState] = useState({ name: "", email: "", message: "", website: "" });
  const [submitStatus, setSubmitStatus] = useState({ type: "idle", text: "" });

  const handleCopy = (text, label) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(""), 2000);
  };

  const handleSubmitInquiry = async (event) => {
    event.preventDefault();
    setSubmitStatus({ type: "submitting", text: "Sending message..." });
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formState),
      });
      const data = await response.json();
      if (!response.ok) {
        setSubmitStatus({ type: "error", text: data.error || "Please check your details." });
        return;
      }
      setFormState({ name: "", email: "", message: "", website: "" });
      setSubmitStatus({
        type: "success",
        text: "Message sent! Thank you for reaching out.",
      });
    } catch {
      if (typeof window !== "undefined") {
        const saved = JSON.parse(localStorage.getItem("portfolio_contact_outbox") || "[]");
        saved.push({ ...formState, savedAt: new Date().toISOString() });
        localStorage.setItem("portfolio_contact_outbox", JSON.stringify(saved));
      }
      setSubmitStatus({
        type: "success",
        text: "Saved offline in your browser outbox. You can also email directly above.",
      });
    }
  };

  return (
    <>
      <div className="flex flex-col h-full w-full @container bg-white rounded-xl overflow-hidden relative">
        <div id="window-header" className="shrink-0 !bg-gray-50 !border-b-[#d1d1d1] !px-4 !py-2">
          <WindowControls target={"contact"} />
          <h2 className="flex-1 text-center text-sm font-bold text-gray-500">Contact Me</h2>
        </div>
        <div className="p-5 space-y-5 flex-1 overflow-y-auto">
          <ContactCard email={EMAIL} phone={PHONE} copied={copied} onCopy={handleCopy} />
          <form
            onSubmit={handleSubmitInquiry}
            aria-label="Send a direct inquiry"
            className="rounded-xl border border-gray-200 bg-gray-50/70 p-4 space-y-3"
          >
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-600">
              Send a Direct Message
            </h3>
            <input
              type="text"
              name="website"
              value={formState.website}
              onChange={(e) => setFormState((prev) => ({ ...prev, website: e.target.value }))}
              tabIndex={-1}
              autoComplete="off"
              className="hidden"
              aria-hidden="true"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                required
                minLength={2}
                placeholder="Your name"
                aria-label="Your name"
                value={formState.name}
                onChange={(e) => setFormState((prev) => ({ ...prev, name: e.target.value }))}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs text-gray-800"
              />
              <input
                type="email"
                required
                placeholder="you@example.com"
                aria-label="Your email"
                value={formState.email}
                onChange={(e) => setFormState((prev) => ({ ...prev, email: e.target.value }))}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs text-gray-800"
              />
            </div>
            <textarea
              required
              minLength={10}
              rows={3}
              placeholder="Tell me about your project or opportunity..."
              aria-label="Your message"
              value={formState.message}
              onChange={(e) => setFormState((prev) => ({ ...prev, message: e.target.value }))}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs text-gray-800"
            />
            <div className="flex items-center justify-between gap-2">
              <button
                type="submit"
                disabled={submitStatus.type === "submitting"}
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
              >
                {submitStatus.type === "submitting" ? "Sending..." : "Send Inquiry"}
              </button>
              {submitStatus.text && (
                <p
                  role="status"
                  className={`text-[11px] font-medium ${
                    submitStatus.type === "error" ? "text-red-600" : "text-emerald-700"
                  }`}
                >
                  {submitStatus.text}
                </p>
              )}
            </div>
          </form>
          <ContactList onSocialClick={setRedirectSocial} />
        </div>

        {redirectSocial && (
          <div className="absolute inset-0 bg-black/30 backdrop-blur-xs flex items-center justify-center z-[100] animate-in fade-in duration-150">
            <div className="bg-white border border-[#c8cbd0]/80 p-5 rounded-2xl shadow-2xl max-w-sm w-full mx-4 text-center space-y-4 transform animate-in zoom-in-95 duration-150">
              <div className="w-11 h-11 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                <Globe className="w-5 h-5 animate-pulse" />
              </div>
              <div className="space-y-1 text-gray-800">
                <h3 className="text-sm font-bold text-gray-900">Open External Link</h3>
                <p className="text-[11.5px] text-gray-500 leading-relaxed font-medium">
                  Do you want to open the social link for{" "}
                  <span className="font-bold text-gray-700 text-gray-800">
                    {redirectSocial.text}
                  </span>
                  ?
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setRedirectSocial(null)}
                  className="flex-1 py-2 bg-gray-100 hover:bg-gray-200 active:bg-gray-300 text-[#333] rounded-xl text-xs font-bold transition-all cursor-pointer border border-gray-200"
                >
                  Cancel
                </button>
                <a
                  href={redirectSocial.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setRedirectSocial(null)}
                  className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center cursor-pointer text-center"
                >
                  Open Link
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
      <ContactAboutModal show={showAbout} onClose={() => setShowAbout(false)} />
    </>
  );
};

const ContactWindow = windowWrapper(Contact, "contact");
export default ContactWindow;
