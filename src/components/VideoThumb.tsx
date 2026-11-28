"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";

// Beth's "Joyful Wellness" video (Vimeo 386381414, 2:15). The old Webflow
// homepage embedded it low on the page; here it is a thumbnail under the
// headline that opens the player in a popup.
const VIMEO_ID = "386381414";

export default function VideoThumb() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group mt-8 flex w-full max-w-sm items-center gap-4 text-left"
        aria-label="Play the Joyful Wellness video (2 minutes 15 seconds)"
      >
        <span className="relative block aspect-video w-44 shrink-0 overflow-hidden rounded-lg shadow-md transition-shadow duration-300 group-hover:shadow-xl">
          <Image
            src="/images/video/joyful-wellness-video.jpg"
            alt=""
            fill
            sizes="176px"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <span className="absolute inset-0 bg-black/10 transition-colors group-hover:bg-black/0" />
          <span className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-primary shadow-lg transition-transform duration-300 group-hover:scale-110">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="ml-0.5 h-5 w-5" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
          </span>
        </span>
        <span>
          <span className="block text-xs font-medium uppercase tracking-[0.2em] text-olive">Watch</span>
          <span className="mt-1 block text-base font-normal text-dark group-hover:text-olive">Joyful Wellness with Beth</span>
          <span className="block text-sm font-light text-gray">2:15</span>
        </span>
      </button>

      {/* Portaled to <body>: the hero animates with transform, which would
          otherwise trap this fixed overlay inside the headline column. */}
      {open && createPortal(
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-dark/85 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Joyful Wellness video"
          onClick={() => setOpen(false)}
        >
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-2xl leading-none text-white transition-colors hover:bg-white/20"
            aria-label="Close video"
          >
            ×
          </button>
          <div className="aspect-video w-full max-w-5xl overflow-hidden rounded-xl bg-black shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <iframe
              src={`https://player.vimeo.com/video/${VIMEO_ID}?autoplay=1&title=0&byline=0&portrait=0`}
              title="Joyful Wellness with Beth"
              className="h-full w-full"
              allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
