"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef, useState } from "react";
import { onIntro, prefersReducedMotion } from "./intro";

// The hero phone's swivel: 156 frames (60 fps, 2.6 s) of the phone flying in and settling face-on,
// encoded with a transparent background — VP9 for Chrome/Firefox, HEVC for Safari (each supports
// alpha in only one of the two). It plays once at the intro moment and ends on its last frame, which
// is the still image; the still is also what Reduce Motion, a failed load or a blocked autoplay see.
// Until the first frame is ready the still is hidden (globals.css, .hero-still), so the page never
// shows the settled phone and then jumps back to the start of the swivel.

const sources = { webm: "/hero/swivel.webm", hevc: "/hero/swivel-hevc.mov" };
/** Give up on the video (and show the still) if it isn't ready by then. */
const readyTimeoutMs = 3000;

/** Safari and every iOS browser (all WebKit) only show alpha in HEVC; everyone else in VP9. */
function needsHevc() {
  const ua = navigator.userAgent;
  return /AppleWebKit/.test(ua) && !/Chrome|Chromium|Edg\/|Firefox/.test(ua);
}

export function HeroSwivel({ still, alt }: { still: StaticImageData; alt: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [mode, setMode] = useState<"pending" | "video" | "still">("pending");

  useEffect(() => {
    const el = video.current;
    if (!el || prefersReducedMotion()) return setMode("still");

    let ready = false;
    let started = false;
    const timeout = window.setTimeout(() => !ready && setMode("still"), readyTimeoutMs);
    const play = () => {
      started = true;
      if (!ready) return;
      el.play().catch(() => setMode("still"));
    };
    const onReady = () => {
      ready = true;
      setMode("video");
      if (started) play();
    };

    el.addEventListener("loadeddata", onReady, { once: true });
    el.addEventListener("error", () => setMode("still"), { once: true });
    el.src = needsHevc() ? sources.hevc : sources.webm;
    el.load();
    const stopIntro = onIntro(play);
    return () => {
      window.clearTimeout(timeout);
      stopIntro();
    };
  }, []);

  return (
    <div className="relative mx-auto aspect-[1080/1920] w-full max-w-[340px] lg:max-w-none">
      <Image
        src={still}
        alt={alt}
        priority
        sizes="(min-width: 1024px) 493px, 70vw"
        className="hero-still absolute inset-0 size-full"
        data-mode={mode}
      />
      <video
        ref={video}
        muted
        playsInline
        preload="auto"
        aria-hidden
        disablePictureInPicture
        className={`absolute inset-0 size-full ${mode === "video" ? "" : "invisible"}`}
      />
    </div>
  );
}
