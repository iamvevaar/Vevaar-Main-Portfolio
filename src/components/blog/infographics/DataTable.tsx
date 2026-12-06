import { ReactNode } from "react";

// Wraps a plain <table> written in MDX. The blog has no remark-gfm, so markdown
// pipe tables don't render; a real <table> also keeps rows and headers explicit
// for crawlers and answer engines. Styling reaches the cells from here because
// JSX tags inside MDX bypass the mdxComponents mapping.
export function DataTable({ children }: { children: ReactNode }) {
  return (
    <div className="my-10 overflow-x-auto rounded-2xl border border-white/10 bg-neutral-950 text-sm [&_table]:w-full [&_table]:border-collapse [&_th]:px-5 [&_th]:py-3 [&_th]:text-left [&_th]:font-mono [&_th]:text-[10px] [&_th]:uppercase [&_th]:tracking-widest [&_th]:text-neutral-500 [&_th]:bg-white/[0.02] [&_th]:border-b [&_th]:border-white/5 [&_td]:px-5 [&_td]:py-3 [&_td]:align-top [&_td]:text-neutral-300 [&_td:first-child]:text-white [&_td:first-child]:font-medium [&_tbody_tr]:border-b [&_tbody_tr]:border-white/5 [&_tbody_tr:last-child]:border-0">
      {children}
    </div>
  );
}
