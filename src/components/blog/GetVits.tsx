// Install card for posts tagged Vits: the right column on wide screens, after
// the article on phones. Same Play referrer tags as the links inside posts,
// plus utm_content so Play Console can tell the card apart from inline links.
// The click is reported to GA by data-cta (see google-analytics.tsx).
export function GetVits({ slug, placement }: { slug: string; placement: "sidebar" | "end" }) {
  const referrer = new URLSearchParams({
    utm_source: "vevaar.com",
    utm_medium: "blog",
    utm_campaign: slug,
    utm_content: `card-${placement}`,
  }).toString();
  const href = `https://play.google.com/store/apps/details?id=com.vits.app&referrer=${encodeURIComponent(referrer)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      data-cta={`get-vits-${placement}`}
      className="group relative block overflow-hidden rounded-2xl bg-[#0E0E0D] p-5 ring-1 ring-white/10 transition-[box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:ring-[#A0FF00]/40"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[#A0FF00]/15 blur-2xl transition-opacity duration-300 group-hover:opacity-100 opacity-60"
      />
      <div className="relative flex items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/blog/vits-icon.png" alt="" width={48} height={48} className="h-12 w-12 rounded-xl" />
        <div>
          <p className="font-outfit text-lg font-semibold leading-tight text-white">Get Vits</p>
          <p className="text-sm text-neutral-400">Free video editor for Android</p>
        </div>
      </div>
      <p className="relative mt-4 text-sm text-neutral-300">No watermark. Works offline. No sign-in.</p>
      <span className="relative mt-4 flex w-full items-center justify-center rounded-full bg-[#A0FF00] px-4 py-2.5 text-sm font-semibold text-black transition-colors group-hover:bg-[#b4ff33]">
        Get it on Google Play
      </span>
    </a>
  );
}
