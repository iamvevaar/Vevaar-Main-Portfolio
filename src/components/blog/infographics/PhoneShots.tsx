"use client";

import { Children, ReactNode, useEffect, useRef, useState } from "react";

const AUTO_MS = 3500; // time on each shot before it slides on
const RESUME_MS = 6000; // pause after the reader touches the carousel

// Two or more screenshots. On wide screens they sit side by side. On phones
// they become a swipeable carousel, one shot at a time, with dots under it,
// so a post's steps don't turn into a long stack of tall phone frames. It
// slides on its own while in view, stops for a while when the reader touches
// it, and never moves for people who ask for reduced motion.
export function PhoneShots({ children }: { children: ReactNode }) {
  const items = Children.toArray(children);
  const count = items.length;
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const pausedUntil = useRef(0);
  const inView = useRef(false);

  // Which shot is showing, from the scroll position (works for swipes too).
  useEffect(() => {
    const track = trackRef.current;
    if (!track || count < 2) return;
    const onScroll = () => {
      const i = Math.round(track.scrollLeft / track.clientWidth);
      setActive(Math.max(0, Math.min(count - 1, i)));
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => track.removeEventListener("scroll", onScroll);
  }, [count]);

  // Auto slide, phones only, only while the carousel is on screen.
  useEffect(() => {
    const track = trackRef.current;
    if (!track || count < 2) return;
    const mobile = window.matchMedia("(max-width: 639px)");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const io = new IntersectionObserver(
      ([e]) => (inView.current = e.isIntersecting),
      { threshold: 0.6 },
    );
    io.observe(track);
    const id = window.setInterval(() => {
      if (!mobile.matches || calm.matches || !inView.current) return;
      if (Date.now() < pausedUntil.current || document.hidden) return;
      const next = (Math.round(track.scrollLeft / track.clientWidth) + 1) % count;
      track.scrollTo({ left: next * track.clientWidth, behavior: "smooth" });
    }, AUTO_MS);
    return () => {
      window.clearInterval(id);
      io.disconnect();
    };
  }, [count]);

  const pause = () => (pausedUntil.current = Date.now() + RESUME_MS);
  const goTo = (i: number) => {
    pause();
    const track = trackRef.current;
    track?.scrollTo({ left: i * track.clientWidth, behavior: "smooth" });
  };

  return (
    <div className="my-10">
      <div
        ref={trackRef}
        onTouchStart={pause}
        onPointerDown={pause}
        className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-2 sm:gap-8 sm:overflow-visible lg:grid-cols-3 [&_figure]:max-w-[260px]"
      >
        {items.map((child, i) => (
          <div
            key={i}
            className="w-full shrink-0 snap-center px-1 sm:w-auto sm:px-0"
            aria-roledescription={count > 1 ? "slide" : undefined}
            aria-label={count > 1 ? `${i + 1} of ${count}` : undefined}
          >
            {child}
          </div>
        ))}
      </div>
      {count > 1 && (
        <div className="mt-4 flex justify-center gap-2 sm:hidden">
          {items.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Show screenshot ${i + 1} of ${count}`}
              aria-current={i === active}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === active ? "w-6 bg-pink-400" : "w-2 bg-neutral-600"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
