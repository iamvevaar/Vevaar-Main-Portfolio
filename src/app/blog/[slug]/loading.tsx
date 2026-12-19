// Shown while a post loads on a client-side visit. Mirrors the post layout:
// latest posts left, article centre, contact card right on wide screens.
const Bar = ({ className }: { className: string }) => <div className={`shimmer rounded-lg ${className}`} />;

export default function PostLoading() {
  return (
    <div className="min-h-screen bg-black">
      <div
        className="mx-auto px-4 pb-32 pt-16 sm:pt-24 xl:grid xl:max-w-[88rem] xl:grid-cols-[minmax(0,1fr)_48rem_minmax(0,1fr)] xl:gap-12"
        aria-busy="true"
        aria-label="Loading post"
      >
        <aside className="hidden xl:block">
          <div className="ml-auto max-w-[17rem] space-y-5">
            <Bar className="h-3 w-24" />
            {Array.from({ length: 5 }, (_, i) => (
              <div key={i} className="space-y-2">
                <Bar className="h-4 w-full" />
                <Bar className="h-3 w-1/2" />
              </div>
            ))}
          </div>
        </aside>

        <article className="mx-auto w-full max-w-3xl xl:max-w-none">
          <Bar className="mb-10 h-4 w-28" />
          <Bar className="h-3 w-64" />
          <Bar className="mt-6 h-10 w-full sm:h-14" />
          <Bar className="mt-3 h-10 w-4/5 sm:h-14" />
          <Bar className="mt-6 h-5 w-full" />
          <Bar className="mt-2 h-5 w-2/3" />
          <div className="mt-14 space-y-3">
            {["w-full", "w-11/12", "w-full", "w-4/5", "w-full", "w-2/3"].map((w, i) => (
              <Bar key={i} className={`h-4 ${w}`} />
            ))}
          </div>
          <div className="shimmer mt-10 aspect-video w-full rounded-2xl" />
        </article>

        <aside className="hidden xl:block">
          <div className="shimmer h-80 max-w-[19rem] rounded-2xl" />
        </aside>
      </div>
    </div>
  );
}
