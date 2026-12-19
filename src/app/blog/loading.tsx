// Shown while the blog index loads on a client-side visit.
const Bar = ({ className }: { className: string }) => <div className={`shimmer rounded-lg ${className}`} />;

export default function BlogLoading() {
  return (
    <div className="min-h-screen bg-black">
      <div className="container mx-auto max-w-6xl px-4 pb-24 pt-14 sm:pt-28" aria-busy="true" aria-label="Loading posts">
        <Bar className="h-3 w-32" />
        <Bar className="mt-7 h-10 w-3/4 sm:h-14 sm:w-1/2" />
        <Bar className="mt-4 h-10 w-full sm:h-14 sm:w-2/3" />

        <div className="mt-8 flex gap-3 sm:mt-12">
          <Bar className="hidden h-12 w-80 rounded-xl sm:block" />
          <Bar className="h-12 flex-1 rounded-xl sm:ml-auto sm:w-72 sm:flex-none" />
          <Bar className="h-12 w-14 rounded-xl sm:w-32" />
        </div>

        <div className="mt-6 grid overflow-hidden rounded-2xl bg-neutral-950 sm:mt-10 sm:rounded-3xl md:grid-cols-[1.2fr_1fr] md:gap-8">
          <div className="shimmer aspect-[1200/630] w-full" />
          <div className="flex flex-col justify-center gap-3 p-5 sm:p-6 md:p-8 md:pl-0">
            <Bar className="h-3 w-40" />
            <Bar className="h-7 w-full" />
            <Bar className="h-7 w-2/3" />
            <Bar className="mt-2 h-4 w-full" />
            <Bar className="h-4 w-5/6" />
          </div>
        </div>

        <div className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className={i > 0 ? "hidden sm:block" : ""}>
              <div className="shimmer aspect-[1200/630] w-full rounded-2xl" />
              <Bar className="mt-4 h-3 w-36" />
              <Bar className="mt-3 h-5 w-full" />
              <Bar className="mt-2 h-5 w-3/4" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
