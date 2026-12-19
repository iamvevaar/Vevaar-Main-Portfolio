"use client";

import { useEffect, useRef, useState } from "react";

// The footer video is about 1.9 MB and sits at the bottom of every page, so it
// only gets a src once the footer is within a screen of the viewport.
export function FooterVideo({ src }: { src: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "100% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      src={near ? src : undefined}
      loop
      autoPlay
      muted
      playsInline
      preload="none"
      aria-hidden="true"
      className="rounded-full h-64 w-64 object-cover bg-neutral-900"
    />
  );
}
