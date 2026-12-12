import Image from "next/image";
import { ReactNode } from "react";

// A real Vits screenshot in a phone-shaped frame. Files live in
// public/blog/<slug>/ as 540 px wide WebP (status and gesture bars cropped),
// made by scripts/blog-shot.sh. alt says what the screen shows, for people on
// screen readers and for image search; caption says what to do on it.
export function PhoneShot({
  src,
  alt,
  caption,
  step,
  width = 540,
  height = 1115,
}: {
  src: string;
  alt: string;
  caption?: ReactNode;
  step?: number | string;
  width?: number;
  height?: number;
}) {
  return (
    <figure className="mx-auto w-full max-w-[280px]">
      {/* The shots have their status and gesture bars cropped, so the app's own
          top bar touches the edge. The padding (in the app's background colour)
          stands in for those bars, so the rounded corners only clip empty space. */}
      <div className="relative overflow-hidden rounded-[2rem] border-[6px] border-neutral-800 bg-[#0e0e0d] px-[3px] pt-6 pb-4 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.8)]">
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          sizes="280px"
          className="block h-auto w-full"
        />
      </div>
      {caption && (
        <figcaption className="mt-3 flex gap-2 text-[13px] leading-snug text-neutral-400">
          {step !== undefined && (
            <span className="font-mono text-pink-400 shrink-0">{step}.</span>
          )}
          <span>{caption}</span>
        </figcaption>
      )}
    </figure>
  );
}

// Two or three shots side by side on wide screens, stacked on phones.
export function PhoneShots({ children }: { children: ReactNode }) {
  return (
    <div className="my-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 [&_figure]:max-w-[260px]">
      {children}
    </div>
  );
}
