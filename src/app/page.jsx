"use client";

import LoadingView from "@module/loading/ui/view/LoadingView";
import RefreshInterceptor from "@module/loading/ui/components/RefreshInterceptor";
import Desktop from "@module/desktop";
import Mobile from "@module/mobile";
import gsap from "gsap";
import { useState, useEffect } from "react";
import useWindowsStore from "@store/window";
import GlobalAudio from "@module/shared/ui/components/GlobalAudio";

import { Draggable } from "gsap/Draggable";
gsap.registerPlugin(Draggable);

export default function Page() {
  const [isMounted, setIsMounted] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [booting, setBooting] = useState(() => {
    if (typeof window !== "undefined") {
      const isRestarting = sessionStorage.getItem("isRestartingSystem") === "true";
      if (isRestarting) {
        return true;
      }
      const navigationEntries =
        window.performance && window.performance.getEntriesByType
          ? window.performance.getEntriesByType("navigation")
          : [];
      const isReload = navigationEntries[0] && navigationEntries[0].type === "reload";
      if (isReload) {
        return false;
      }
    }
    return true;
  });

  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    if (typeof window !== "undefined") {
      const isRestarting = sessionStorage.getItem("isRestartingSystem") === "true";
      if (isRestarting) {
        return false;
      }
      const navigationEntries =
        window.performance && window.performance.getEntriesByType
          ? window.performance.getEntriesByType("navigation")
          : [];
      const isReload = navigationEntries[0] && navigationEntries[0].type === "reload";
      if (isReload) {
        return sessionStorage.getItem("wasLoggedIn") === "true";
      }
    }
    return false;
  });

  const closeAllWindows = useWindowsStore((state) => state.closeAllWindows);

  useEffect(() => {
    setIsMounted(true);
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    const preventContextMenu = (event) => {
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        target.closest("input, textarea, select, a, [contenteditable='true']")
      ) {
        return;
      }
      event.preventDefault();
    };
    document.addEventListener("contextmenu", preventContextMenu, true);
    return () => {
      document.removeEventListener("contextmenu", preventContextMenu, true);
    };
  }, []);

  useEffect(() => {
    if (isMounted) {
      closeAllWindows();
    }
  }, [isMobile, closeAllWindows, isMounted]);

  if (!isMounted) {
    return (
      <main
        className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-8"
        suppressHydrationWarning={true}
      >
        <div className="max-w-xl space-y-4">
          <h1 className="text-3xl font-bold tracking-tight">Harry Mofoka — Full-Stack Developer</h1>
          <p className="text-sm text-zinc-300 leading-relaxed">
            Interactive macOS &amp; iOS developer portfolio showcasing full-stack web applications,
            UI engineering, API design, and software systems built with Next.js, React, TypeScript,
            and Node.js.
          </p>
          <p className="text-xs text-zinc-400">
            Loading interactive desktop environment…
          </p>
        </div>
      </main>
    );
  }

  if (isMobile) {
    return (
      <>
        <RefreshInterceptor
          enabled={!booting}
          isLoggedIn={isLoggedIn}
          setBooting={setBooting}
          setIsLoggedIn={setIsLoggedIn}
        />
        <LoadingView
          booting={booting}
          isLoggedIn={isLoggedIn}
          isMobile={isMobile}
          onBootComplete={() => {
            setBooting(false);
            sessionStorage.removeItem("isRestartingSystem");
            sessionStorage.removeItem("wasLoggedIn");
          }}
          onLogin={() => setIsLoggedIn(true)}
        />
        {isLoggedIn && (
          <>
            <Mobile />
            <GlobalAudio />
          </>
        )}
      </>
    );
  }

  return (
    <>
      <RefreshInterceptor
        enabled={!booting}
        isLoggedIn={isLoggedIn}
        setBooting={setBooting}
        setIsLoggedIn={setIsLoggedIn}
      />
      <LoadingView
        booting={booting}
        isLoggedIn={isLoggedIn}
        isMobile={isMobile}
        onBootComplete={() => {
          setBooting(false);
          sessionStorage.removeItem("isRestartingSystem");
          sessionStorage.removeItem("wasLoggedIn");
        }}
        onLogin={() => setIsLoggedIn(true)}
      />
      {isLoggedIn && (
        <>
          <Desktop />
          <GlobalAudio />
        </>
      )}
    </>
  );
}
