"use client";
import { useEffect, useRef, useState } from "react";
import {
  IconBrandLinkedin,
  IconBrandWhatsapp,
  IconBrandX,
  IconCheck,
  IconLink,
  IconMail,
} from "@tabler/icons-react";

type Props = { url: string; title: string };

function targets(url: string, title: string) {
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  return [
    { label: "WhatsApp", icon: IconBrandWhatsapp, href: `https://wa.me/?text=${t}%20${u}` },
    { label: "X", icon: IconBrandX, href: `https://x.com/intent/post?text=${t}&url=${u}` },
    { label: "LinkedIn", icon: IconBrandLinkedin, href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
    { label: "Email", icon: IconMail, href: `mailto:?subject=${t}&body=${t}%0A%0A${u}` },
  ];
}

function useCopy(url: string) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable: nothing to do.
    }
  };
  return { copied, copy };
}

// Paper plane drawn in the purple-to-pink of the post titles. It lifts off a
// little on hover, as if the post is being sent.
function PlaneIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      className="transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:-rotate-6"
    >
      <defs>
        <linearGradient id="share-plane" x1="2" y1="22" x2="22" y2="2" gradientUnits="userSpaceOnUse">
          <stop stopColor="#a855f7" />
          <stop offset="0.5" stopColor="#8b5cf6" />
          <stop offset="1" stopColor="#ec4899" />
        </linearGradient>
      </defs>
      <path
        d="M21.5 2.5 10.6 13.4M21.5 2.5l-6.9 19-4-8.1-8.1-4 19-6.9Z"
        stroke="url(#share-plane)"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Top of the post. Phones get the system share sheet; desktop gets a menu.
export function ShareButton({ url, title }: Props) {
  const [open, setOpen] = useState(false);
  const { copied, copy } = useCopy(url);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  const onClick = async () => {
    const touch = window.matchMedia("(pointer: coarse)").matches;
    if (touch && navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
      }
    }
    setOpen((o) => !o);
  };

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        onClick={onClick}
        aria-haspopup="menu"
        aria-expanded={open}
        className="group inline-flex items-center gap-2 rounded-full bg-white/[0.06] px-3.5 py-1.5 font-mono text-xs text-neutral-300 transition-colors hover:bg-white/[0.1] hover:text-white"
      >
        <PlaneIcon />
        Share
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-30 mt-2 w-52 overflow-hidden rounded-xl bg-neutral-900 p-1 text-sm shadow-2xl shadow-black/60 ring-1 ring-white/10"
        >
          <button
            role="menuitem"
            onClick={copy}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-neutral-300 hover:bg-white/[0.06] hover:text-white"
          >
            {copied ? <IconCheck size={16} className="text-green-400" /> : <IconLink size={16} />}
            {copied ? "Link copied" : "Copy link"}
          </button>
          {targets(url, title).map(({ label, icon: Icon, href }) => (
            <a
              key={label}
              role="menuitem"
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-neutral-300 hover:bg-white/[0.06] hover:text-white"
            >
              <Icon size={16} />
              {label}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

// End of the post: the same targets as a row of icons.
export function ShareRow({ url, title }: Props) {
  const { copied, copy } = useCopy(url);
  const btn =
    "flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.06] text-neutral-300 transition-colors hover:bg-white/[0.12] hover:text-white";
  return (
    <div className="flex flex-wrap items-center gap-4">
      <p className="font-mono text-xs uppercase tracking-widest text-neutral-500">Share this post</p>
      <div className="flex gap-2">
        {targets(url, title).map(({ label, icon: Icon, href }) => (
          <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={`Share on ${label}`} className={btn}>
            <Icon size={18} />
          </a>
        ))}
        <button type="button" onClick={copy} aria-label={copied ? "Link copied" : "Copy link"} className={btn}>
          {copied ? <IconCheck size={18} className="text-green-400" /> : <IconLink size={18} />}
        </button>
      </div>
    </div>
  );
}
