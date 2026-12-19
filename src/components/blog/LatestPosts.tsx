import Link from "next/link";
import { IconArrowRight } from "@tabler/icons-react";
import { getAllPosts } from "@/lib/blog";

/** The newest posts other than the one being read. */
export function LatestPosts({ currentSlug, count = 5 }: { currentSlug: string; count?: number }) {
  const posts = getAllPosts()
    .filter((p) => p.slug !== currentSlug)
    .slice(0, count);
  if (posts.length === 0) return null;

  return (
    <nav aria-label="Latest posts">
      <p className="mb-4 text-[11px] font-mono uppercase tracking-widest text-neutral-400">
        Latest posts
      </p>
      <ul className="space-y-1">
        {posts.map((p) => (
          <li key={p.slug}>
            <Link
              href={`/blog/${p.slug}`}
              className="group block rounded-xl border border-transparent px-3 py-3 -mx-3 hover:border-white/10 hover:bg-white/[0.03] transition-colors"
            >
              <span className="block text-sm leading-snug text-neutral-300 group-hover:text-white line-clamp-3">
                {p.title}
              </span>
              <span className="mt-1.5 block text-[11px] font-mono text-neutral-500">
                {p.date}
                {p.readingTime && ` · ${p.readingTime}`}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <Link
        href="/blog"
        className="group mt-4 inline-flex items-center gap-2 text-xs font-mono text-purple-300 hover:text-white transition-colors"
      >
        All posts
        <IconArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
      </Link>
    </nav>
  );
}
