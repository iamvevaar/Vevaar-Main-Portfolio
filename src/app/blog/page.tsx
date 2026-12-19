import Link from "next/link";
import type { Metadata } from "next";
import { getAllPosts } from "@/lib/blog";
import { Spotlight } from "@/components/ui/spotlight";
import { BlogIndex } from "@/components/blog/BlogIndex";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Build-in-public notes on engineering, design, and the in-between.",
};

export default function BlogPage() {
  const posts = getAllPosts();

  return (
    <div className="relative min-h-screen bg-black text-white overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-screen overflow-hidden">
        <Spotlight
          className="-top-40 left-0 md:-top-20 md:left-60"
          fill="white"
        />
      </div>

      <div className="relative container mx-auto px-4 pt-14 sm:pt-28 pb-24 sm:pb-32 max-w-6xl">
        <p className="text-xs sm:text-sm uppercase tracking-[0.3em] font-mono text-neutral-500 mb-6">
          Build in public
        </p>
        <h1 className="font-outfit text-4xl sm:text-6xl leading-[1.1]">
          <span className="text-white">Notes from the desk.</span>
          <span className="block mt-3 bg-clip-text text-transparent bg-gradient-to-r from-purple-500 via-violet-500 to-pink-500">
            Code, design, and the in-between.
          </span>
        </h1>

        <BlogIndex posts={posts} />
      </div>
    </div>
  );
}
