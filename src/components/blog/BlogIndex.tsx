"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { IconAdjustmentsHorizontal, IconCheck, IconSearch } from "@tabler/icons-react";
import type { BlogPostMeta } from "@/lib/blog";

type Topic = { key: string; label: string; match: (p: BlogPostMeta) => boolean };

const TOPICS: Topic[] = [
  { key: "all", label: "All", match: () => true },
  { key: "vits", label: "Vits video editor", match: (p) => p.tags.includes("Vits") },
  { key: "eng", label: "Engineering", match: (p) => !p.tags.includes("Vits") },
];

type Sort = "new" | "old" | "short";
const SORTS: { key: Sort; label: string }[] = [
  { key: "new", label: "Newest" },
  { key: "old", label: "Oldest" },
  { key: "short", label: "Quick reads" },
];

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

// Share image with a shimmer behind it until it arrives, then a soft fade in.
function Thumb({ slug, eager = false, className = "" }: { slug: string; eager?: boolean; className?: string }) {
  const [loaded, setLoaded] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  // A cached image can finish before React attaches onLoad.
  useEffect(() => {
    if (ref.current?.complete && ref.current.naturalWidth) setLoaded(true);
  }, []);
  return (
    <div className={`aspect-[1200/630] w-full ${loaded ? "bg-neutral-900" : "shimmer"} ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={ref}
        src={thumb(slug)}
        alt=""
        loading={eager ? "eager" : "lazy"}
        onLoad={() => setLoaded(true)}
        className={`h-full w-full object-cover transition-[opacity,filter,transform] duration-700 ease-out ${
          loaded ? "scale-100 opacity-100 blur-0" : "scale-[1.02] opacity-0 blur-md"
        }`}
      />
    </div>
  );
}

function PostCard({ p, className = "" }: { p: BlogPostMeta; className?: string }) {
  return (
    <Link href={`/blog/${p.slug}`} className={`group block ${className}`}>
      <Thumb slug={p.slug} className="overflow-hidden rounded-2xl transition-transform group-hover:-translate-y-1" />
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
  const [panel, setPanel] = useState(false);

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
      {/* Desktop: topic switch, search and sort in one row. */}
      <div className="mt-12 hidden items-center gap-4 sm:flex">
        <div className="flex rounded-xl bg-white/[0.04] p-1 text-sm">
          {TOPICS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTopic(t.key)}
              className={`rounded-lg px-4 py-2 ${
                topic === t.key ? "bg-white text-black" : "text-neutral-400 hover:text-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <SearchBox q={q} setQ={setQ} />
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as Sort)}
          aria-label="Sort posts"
          className="rounded-xl bg-white/[0.04] px-4 py-3 text-sm text-neutral-300 outline-none"
        >
          {SORTS.map((o) => (
            <option key={o.key} value={o.key}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      {/* Phones: search plus one Filter button; topic and sort open below it. */}
      <div className="mt-8 sm:hidden">
        <div className="flex gap-2">
          <div className="flex-1">
            <SearchBox q={q} setQ={setQ} />
          </div>
          <button
            onClick={() => setPanel((o) => !o)}
            aria-expanded={panel}
            aria-label="Filter and sort"
            className={`relative flex items-center gap-2 rounded-xl px-4 text-sm ${
              panel ? "bg-white text-black" : "bg-white/[0.04] text-neutral-300"
            }`}
          >
            <IconAdjustmentsHorizontal size={18} />
            {(topic !== "all" || sort !== "new") && (
              <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-pink-500" />
            )}
          </button>
        </div>
        {panel && (
          <div className="mt-2 grid grid-cols-2 gap-6 rounded-xl bg-white/[0.04] p-4 text-sm">
            {[
              { title: "Topic", items: TOPICS, value: topic, set: setTopic },
              { title: "Sort", items: SORTS, value: sort, set: (k: string) => setSort(k as Sort) },
            ].map((g) => (
              <div key={g.title}>
                <p className="mb-2 font-mono text-[11px] uppercase tracking-widest text-neutral-500">{g.title}</p>
                {g.items.map((o) => (
                  <button
                    key={o.key}
                    onClick={() => g.set(o.key)}
                    className={`flex w-full items-center justify-between py-1.5 text-left ${
                      g.value === o.key ? "text-white" : "text-neutral-500"
                    }`}
                  >
                    {o.label}
                    {g.value === o.key && <IconCheck size={14} className="text-pink-400" />}
                  </button>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>

      {!lead && (
        <p className="py-16 text-center font-mono text-sm text-neutral-500">Nothing matches that. Try another word.</p>
      )}

      {lead && !filtering && (
        <>
          <Link
            href={`/blog/${lead.slug}`}
            className="group mt-6 grid overflow-hidden rounded-2xl sm:mt-10 sm:rounded-3xl bg-neutral-950 md:grid-cols-[1.2fr_1fr] md:gap-8"
          >
            <Thumb slug={lead.slug} eager />
            <div className="flex flex-col justify-center p-5 sm:p-6 md:p-8 md:pl-0">
              <span className="font-mono text-xs text-pink-400">Latest · {fmt(lead.date)}</span>
              <h2 className="mt-2 font-outfit text-xl leading-snug text-white group-hover:text-pink-300 sm:text-3xl">{lead.title}</h2>
              <p className="mt-2 line-clamp-3 text-sm text-neutral-400 sm:mt-3 sm:line-clamp-none sm:text-base">{lead.description}</p>
            </div>
          </Link>
          <h2 className="mb-4 mt-10 font-mono text-xs uppercase tracking-widest text-neutral-500 sm:hidden">More posts</h2>
          <AutoScrollRow posts={rest} />
        </>
      )}

      <div
        className={`mt-6 gap-x-6 gap-y-10 sm:mt-10 sm:grid sm:grid-cols-2 lg:grid-cols-3 ${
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
