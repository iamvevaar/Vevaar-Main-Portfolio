import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { compileMDX } from "next-mdx-remote/rsc";
import { IconArrowLeft } from "@tabler/icons-react";
import { getAllSlugs, getPostSource, getPostAgentSource } from "@/lib/blog";
import { mdxComponents } from "@/components/blog/mdx-components";
import { CopyMarkdown } from "@/components/blog/CopyMarkdown";
import { ReadingProgress } from "@/components/blog/ReadingProgress";
import { Spotlight } from "@/components/ui/spotlight";
import { SITE, SOCIALS } from "@/lib/site";
import { LatestPosts } from "@/components/blog/LatestPosts";
import { AskMe } from "@/components/blog/AskMe";
import { ShareButton, ShareRow } from "@/components/blog/SharePost";
import JoinList from "@/components/sections/JoinList";

type Frontmatter = {
  title: string;
  description: string;
  date: string;
  updated?: string;
  readingTime?: string;
  tags?: string[];
};

export async function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const source = getPostSource(slug);
  if (!source) return {};
  const { frontmatter } = await compileMDX<Frontmatter>({
    source,
    options: { parseFrontmatter: true },
  });
  return {
    title: frontmatter.title,
    description: frontmatter.description,
    alternates: { canonical: `/blog/${slug}` },
    authors: [{ name: SITE.personName, url: SITE.url }],
    keywords: frontmatter.tags,
    openGraph: {
      type: "article",
      url: `${SITE.url}/blog/${slug}`,
      siteName: SITE.name,
      title: frontmatter.title,
      description: frontmatter.description,
      publishedTime: frontmatter.date,
      authors: [SITE.url],
      tags: frontmatter.tags,
    },
    twitter: {
      card: "summary_large_image",
      title: frontmatter.title,
      description: frontmatter.description,
      creator: `@${SITE.xHandle}`,
    },
  };
}

export default async function BlogPost({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const source = getPostSource(slug);
  if (!source) notFound();

  const agentSource = getPostAgentSource(slug);
  const postUrl = `${SITE.url}/blog/${slug}`;

  const { content, frontmatter } = await compileMDX<Frontmatter>({
    source,
    components: mdxComponents,
    options: { parseFrontmatter: true },
  });

  // BlogPosting tied by @id back to the Person in the root layout, so a crawler
  // reads "this post was written by that entity" rather than meeting a fresh
  // unknown author on every URL.
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${SITE.url}/blog/${slug}#post`,
    headline: frontmatter.title,
    description: frontmatter.description,
    datePublished: frontmatter.date,
    dateModified: frontmatter.updated ?? frontmatter.date,
    keywords: frontmatter.tags,
    inLanguage: "en",
    image: `${SITE.url}/blog/${slug}/opengraph-image`,
    mainEntityOfPage: `${SITE.url}/blog/${slug}`,
    author: {
      "@type": "Person",
      "@id": `${SITE.url}/#person`,
      name: SITE.personName,
      url: SITE.url,
      sameAs: [...SOCIALS],
    },
    publisher: { "@id": `${SITE.url}/#person` },
    // Vits posts name the app (defined in the root layout) as their subject,
    // so engines read them as pages about Vits, not loose mentions.
    ...(frontmatter.tags?.includes("Vits") && {
      about: { "@id": "https://vits.vevaar.com/#app" },
    }),
  };

  return (
    <div className="relative min-h-screen bg-black text-white overflow-x-clip">
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <ReadingProgress />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-screen overflow-hidden">
        <Spotlight
          className="-top-40 left-0 md:-top-20 md:left-60"
          fill="white"
        />
      </div>

      {/* Wide screens: latest posts on the left, a contact card on the right,
          both sticky beside the article. Narrower screens get the same two
          things after the article instead. */}
      <div className="relative mx-auto px-4 pt-16 sm:pt-24 pb-32 xl:grid xl:max-w-[88rem] xl:grid-cols-[minmax(0,1fr)_48rem_minmax(0,1fr)] xl:gap-12">
        <aside className="hidden xl:block">
          <div className="sticky top-10 ml-auto max-w-[17rem]">
            <LatestPosts currentSlug={slug} />
          </div>
        </aside>

      <article className="relative mx-auto max-w-3xl xl:max-w-none">
        <div className="flex items-center justify-between gap-4 mb-10">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-sm font-mono text-neutral-500 hover:text-white transition-colors"
          >
            <IconArrowLeft size={16} />
            Back to blog
          </Link>
          <div className="flex items-center gap-2">
            <ShareButton url={postUrl} title={frontmatter.title} />
            {agentSource && <CopyMarkdown source={agentSource} />}
          </div>
        </div>

        <header className="mb-12">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-neutral-500 mb-5">
            <time>{frontmatter.date}</time>
            {frontmatter.readingTime && <span>·</span>}
            {frontmatter.readingTime && <span>{frontmatter.readingTime}</span>}
            {frontmatter.tags && frontmatter.tags.length > 0 && <span>·</span>}
            {frontmatter.tags?.map((t) => (
              <span
                key={t}
                className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-neutral-400"
              >
                {t}
              </span>
            ))}
          </div>
          <h1 className="font-outfit text-4xl sm:text-5xl md:text-6xl font-bold leading-[1.05]">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-violet-400 to-pink-400">
              {frontmatter.title}
            </span>
          </h1>
          <p className="mt-5 text-lg sm:text-xl text-neutral-400 leading-relaxed">
            {frontmatter.description}
          </p>
        </header>

        <div className="text-base sm:text-lg">{content}</div>

        <div className="mt-16 border-t border-white/10 pt-8">
          <ShareRow url={postUrl} title={frontmatter.title} />
        </div>

        <div className="xl:hidden mt-20 border-t border-white/10 pt-12">
          <LatestPosts currentSlug={slug} count={4} />
        </div>
      </article>

        <aside className="hidden xl:block">
          <div className="sticky top-10 max-w-[19rem]">
            <AskMe slug={slug} />
          </div>
        </aside>
      </div>

      <div className="xl:hidden border-t border-white/10">
        <JoinList />
      </div>
    </div>
  );
}
