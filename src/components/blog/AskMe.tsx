"use client";

import { useState } from "react";
import {
  IconBrandGithub,
  IconBrandInstagram,
  IconBrandLinkedin,
  IconBrandX,
  IconBrandYoutube,
  IconMail,
} from "@tabler/icons-react";
import { sendContact } from "@/lib/contact";

const SOCIAL_LINKS = [
  { href: "https://www.linkedin.com/in/vevaar/", label: "LinkedIn", Icon: IconBrandLinkedin },
  { href: "https://x.com/gautammsuthar", label: "X", Icon: IconBrandX },
  { href: "https://github.com/iamvevaar", label: "GitHub", Icon: IconBrandGithub },
  { href: "https://www.instagram.com/iamvevaar/", label: "Instagram", Icon: IconBrandInstagram },
  { href: "https://www.youtube.com/@iamvevaar", label: "YouTube", Icon: IconBrandYoutube },
  { href: "mailto:iamvevaar@gmail.com", label: "Email", Icon: IconMail },
];

const field =
  "w-full rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white placeholder:text-neutral-600 focus:border-purple-400/60 focus:outline-none transition-colors";

/** A short contact form for a post's side column; lands in the same sheet as the home page form. */
export function AskMe({ slug }: { slug: string }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  const valid = name.trim() !== "" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && message.trim() !== "";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid || state === "sending") return;
    setState("sending");
    try {
      // The slug goes in front so the sheet shows which post the question is about.
      await sendContact(name.trim(), email.trim(), `[blog/${slug}] ${message.trim()}`);
      setState("sent");
      setName("");
      setEmail("");
      setMessage("");
    } catch {
      setState("error");
    }
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
      <p className="font-outfit text-lg font-semibold text-white">Questions about this post?</p>
      <p className="mt-1 text-sm text-neutral-400">Write to me directly. I read every message.</p>

      {state === "sent" ? (
        <p className="mt-5 rounded-xl border border-green-500/30 bg-green-500/10 px-3 py-3 text-sm text-green-300">
          Thanks, got it. I&apos;ll reply by email.
        </p>
      ) : (
        <form onSubmit={submit} className="mt-5 space-y-3">
          <input aria-label="Your name" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} className={field} />
          <input aria-label="Your email" type="email" placeholder="Your email" value={email} onChange={(e) => setEmail(e.target.value)} className={field} />
          <textarea aria-label="Your message" placeholder="Your question or comment" rows={4} value={message} onChange={(e) => setMessage(e.target.value)} className={`${field} resize-none`} />
          <button
            type="submit"
            disabled={!valid || state === "sending"}
            className="cta-glow w-full px-4 py-2 text-sm font-medium text-white/90 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {state === "sending" ? "Sending…" : "Send"}
          </button>
          {state === "error" && <p className="text-xs text-red-400">Couldn&apos;t send. Try again, or email me.</p>}
        </form>
      )}

      <div className="mt-6 border-t border-white/10 pt-4">
        <p className="mb-3 text-[11px] font-mono uppercase tracking-widest text-neutral-500">Connect with me</p>
        <div className="flex flex-wrap gap-2">
          {SOCIAL_LINKS.map(({ href, label, Icon }) => (
            <a
              key={label}
              href={href}
              target={href.startsWith("http") ? "_blank" : undefined}
              rel="noopener noreferrer"
              aria-label={label}
              title={label}
              className="grid h-9 w-9 place-items-center rounded-full border border-white/10 text-neutral-400 hover:border-purple-400/60 hover:text-white transition-colors"
            >
              <Icon size={16} />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
