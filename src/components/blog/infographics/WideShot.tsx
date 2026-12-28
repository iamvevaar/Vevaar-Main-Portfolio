import Image from "next/image";

// A full-width picture in a post, such as a side by side comparison. Files
// live in public/blog/<slug>/ and are 1440 x 720. left and right label the halves.
export function WideShot({
  src,
  alt,
  caption,
  left,
  right,
}: {
  src: string;
  alt: string;
  caption?: string;
  left?: string;
  right?: string;
}) {
  return (
    <figure className="my-10">
      <div className="overflow-hidden rounded-2xl border border-neutral-800">
        <Image
          src={src}
          alt={alt}
          width={1440}
          height={720}
          sizes="(max-width: 768px) 100vw, 768px"
          className="block h-auto w-full"
        />
      </div>
      {left && right && (
        <div className="mt-3 grid grid-cols-2 gap-3 text-center text-[13px] leading-snug text-neutral-300">
          <span>{left}</span>
          <span>{right}</span>
        </div>
      )}
      {caption && (
        <figcaption className="mt-2 text-center text-[13px] leading-snug text-neutral-400">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
