"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { IconSearch } from "@tabler/icons-react";
import type { BlogPostMeta } from "@/lib/blog";

type Topic = { key: string; label: string; match: (p: BlogPostMeta) => boolean };

const TOPICS: Topic[] = [
  { key: "all", label: "All", match: () => true },
  { key: "vits", label: "Vits video editor", match: (p) => p.tags.includes("Vits") },
  { key: "eng", label: "Engineering", match: (p) => !p.tags.includes("Vits") },
];

type Sort = "new" | "old" | "short";

const fmt = (d: string) =>
  new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const mins = (r: string) => parseInt(r) || 0;
// The post's share card (see app/blog/[slug]/opengraph-image.tsx).
const thumb = (slug: string) => `/blog/${slug}/opengraph-image`;

function SearchBox({ q, setQ }: { q: string; setQ: (s: string) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        ref.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    <label className="flex items-center gap-3 rounded-xl bg-white/[0.04] px-4 py-3 text-sm focus-within:bg-white/[0.07] sm:ml-auto sm:w-72">
      <IconSearch size={16} className="text-neutral-500" />
      <input
        ref={ref}
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search posts"
        aria-label="Search posts"
        className="w-full bg-transparent text-white placeholder:text-neutral-500 outline-none"
      />
      <kbd className="hidden font-mono text-[11px] text-neutral-500 sm:block">⌘K</kbd>
    </label>
  );
}

function PostCard({ p, className = "" }: { p: BlogPostMeta; className?: string }) {
  return (
    <Link href={`/blog/${p.slug}`} className={`group block ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={thumb(p.slug)}
        alt=""
        loading="lazy"
        className="aspect-[1200/630] w-full rounded-2xl bg-neutral-900 object-cover transition-transform group-hover:-translate-y-1"
      />
      <p className="mt-4 font-mono text-xs text-neutral-500">
        {fmt(p.date)} · {p.readingTime}
      </p>
      <h3 className="mt-2 font-outfit text-lg leading-snug text-white group-hover:text-pink-300">{p.title}</h3>
    </Link>
  );
}

// Phones: the posts slide past one card at a time. Touching the row pauses it,
// and it still swipes by hand. Off for people who ask for reduced motion.
function AutoScrollRow({ posts }: { posts: BlogPostMeta[] }) {
  const row = useRef<HTMLDivElement>(null);
  const paused = useRef(false);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = row.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let resume: ReturnType<typeof setTimeout>;
    const pause = () => {
      paused.current = true;
      clearTimeout(resume);
    };
    const unpause = () => {
      clearTimeout(resume);
      resume = setTimeout(() => (paused.current = false), 4000);
    };
    el.addEventListener("touchstart", pause, { passive: true });
    el.addEventListener("touchend", unpause);
    const timer = setInterval(() => {
      if (paused.current || document.hidden) return;
      const card = el.firstElementChild as HTMLElement | null;
      if (!card) return;
      const step = card.offsetWidth + 16;
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 8;
      el.scrollTo({ left: atEnd ? 0 : el.scrollLeft + step, behavior: "smooth" });
    }, 3500);
    return () => {
      clearInterval(timer);
      clearTimeout(resume);
      el.removeEventListener("touchstart", pause);
      el.removeEventListener("touchend", unpause);
    };
  }, []);

  const onScroll = () => {
    const el = row.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (el && card) setActive(Math.round(el.scrollLeft / (card.offsetWidth + 16)));
  };

  return (
    <div className="sm:hidden">
      <div
        ref={row}
        onScroll={onScroll}
        className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {posts.map((p) => (
          <PostCard key={p.slug} p={p} className="w-[82%] shrink-0 snap-start" />
        ))}
      </div>
      <div className="mt-5 flex justify-center gap-1.5" aria-hidden>
        {posts.map((p, i) => (
          <span
            key={p.slug}
            className={`h-1.5 rounded-full transition-all ${i === active ? "w-5 bg-white" : "w-1.5 bg-white/20"}`}
          />
        ))}
      </div>
    </div>
  );
}

export function BlogIndex({ posts }: { posts: BlogPostMeta[] }) {
  const [q, setQ] = useState("");
  const [topic, setTopic] = useState("all");
  const [sort, setSort] = useState<Sort>("new");

  const list = useMemo(() => {
    const t = TOPICS.find((x) => x.key === topic)!;
    const needle = q.trim().toLowerCase();
    const out = posts.filter(
      (p) =>
        t.match(p) &&
        (!needle || [p.title, p.description, ...p.tags].join(" ").toLowerCase().includes(needle)),
    );
    if (sort === "old") out.reverse();
    if (sort === "short") out.sort((a, b) => mins(a.readingTime) - mins(b.readingTime));
    return out;
  }, [posts, q, topic, sort]);

  const filtering = Boolean(q) || topic !== "all" || sort !== "new";
  const [lead, ...rest] = list;

  return (
    <>
      <div className="mt-12 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
        <div className="flex rounded-xl bg-white/[0.04] p-1 text-sm">
          {TOPICS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTopic(t.key)}
              className={`flex-1 rounded-lg px-4 py-2 sm:flex-none ${
                topic === t.key ? "bg-white text-black" : "text-neutral-400 hover:text-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="flex gap-3 sm:contents">
          <div className="flex-1 sm:contents">
            <SearchBox q={q} setQ={setQ} />
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            aria-label="Sort posts"
            className="rounded-xl bg-white/[0.04] px-4 py-3 text-sm text-neutral-300 outline-none"
          >
            <option value="new">Newest</option>
            <option value="old">Oldest</option>
            <option value="short">Quick reads</option>
          </select>
        </div>
      </div>

      {!lead && (
        <p className="py-16 text-center font-mono text-sm text-neutral-500">Nothing matches that. Try another word.</p>
      )}

      {lead && !filtering && (
        <>
          <Link
            href={`/blog/${lead.slug}`}
            className="group mt-10 grid overflow-hidden rounded-3xl bg-neutral-950 md:grid-cols-[1.2fr_1fr] md:gap-8"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={thumb(lead.slug)} alt="" className="aspect-[1200/630] w-full object-cover" />
            <div className="flex flex-col justify-center p-6 md:p-8 md:pl-0">
              <span className="font-mono text-xs text-pink-400">Latest · {fmt(lead.date)}</span>
              <h2 className="mt-3 font-outfit text-2xl text-white group-hover:text-pink-300 sm:text-3xl">{lead.title}</h2>
              <p className="mt-3 text-neutral-400">{lead.description}</p>
            </div>
          </Link>
          <h2 className="mb-5 mt-12 font-mono text-xs uppercase tracking-widest text-neutral-500 sm:hidden">More posts</h2>
          <AutoScrollRow posts={rest} />
        </>
      )}

      <div
        className={`mt-10 gap-x-6 gap-y-10 sm:grid sm:grid-cols-2 lg:grid-cols-3 ${
          filtering ? "grid" : "hidden"
        }`}
      >
        {(filtering ? list : rest).map((p) => (
          <PostCard key={p.slug} p={p} />
        ))}
      </div>
    </>
  );
}
