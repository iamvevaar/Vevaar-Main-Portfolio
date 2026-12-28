import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { fillStats } from "./vits-stats";

export type BlogPostMeta = {
  slug: string;
  title: string;
  description: string;
  date: string;
  updated?: string;
  readingTime: string;
  tags: string[];
  cover?: string;
};

const BLOG_DIR = path.join(process.cwd(), "content", "blog");

// Every read goes through here, so {{vits.*}} numbers are filled in for the page,
// its metadata and schema, the feeds and the copied Markdown alike.
const readPost = (file: string) => fillStats(fs.readFileSync(file, "utf-8"));

export function getAllPosts(): BlogPostMeta[] {
  if (!fs.existsSync(BLOG_DIR)) return [];
  const files = fs.readdirSync(BLOG_DIR).filter((f) => f.endsWith(".mdx"));
  return files
    .map((file) => {
      const raw = readPost(path.join(BLOG_DIR, file));
      const { data } = matter(raw);
      return {
        slug: file.replace(/\.mdx$/, ""),
        title: data.title ?? "",
        description: data.description ?? "",
        date: data.date ?? "",
        updated: data.updated,
        readingTime: data.readingTime ?? "",
        tags: (data.tags as string[]) ?? [],
        cover: data.cover,
      } as BlogPostMeta;
    })
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getPostSource(slug: string): string | null {
  const file = path.join(BLOG_DIR, `${slug}.mdx`);
  if (!fs.existsSync(file)) return null;
  return readPost(file);
}

export function getPostAgentSource(slug: string): string | null {
  const file = path.join(BLOG_DIR, `${slug}.agent.md`);
  if (!fs.existsSync(file)) return null;
  return readPost(file);
}

// Not every post ships an agent companion, so callers that advertise them
// publicly (the ARD catalog, sitemaps) must filter rather than assume.
export function hasAgentSource(slug: string): boolean {
  return fs.existsSync(path.join(BLOG_DIR, `${slug}.agent.md`));
}

export function getAllSlugs(): string[] {
  if (!fs.existsSync(BLOG_DIR)) return [];
  return fs
    .readdirSync(BLOG_DIR)
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => f.replace(/\.mdx$/, ""));
}

export type Faq = { question: string; answer: string };

// Pulls the Q&A out of a post's FAQ section (an "## ...Questions/FAQ..."
// heading followed by "### question" + answer paragraphs) for FAQPage schema.
// Answers are flattened to plain text: links keep their words, markup goes.
export function getPostFaqs(source: string): Faq[] {
  const body = source.replace(/^---[\s\S]*?---/, "");
  const start = body.search(/^## .*(FAQ|[Qq]uestions)/m);
  if (start === -1) return [];
  const rest = body.slice(start).split("\n").slice(1).join("\n");
  const end = rest.search(/^## /m);
  const section = end === -1 ? rest : rest.slice(0, end);
  return section
    .split(/^### /m)
    .slice(1)
    .map((block) => {
      const [q, ...lines] = block.split("\n");
      const answer = lines
        .join("\n")
        .replace(/<[^>]+>/g, "")
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .replace(/[*_`]/g, "")
        .replace(/\s+/g, " ")
        .trim();
      return { question: q.trim(), answer };
    })
    .filter((f) => f.question && f.answer);
}
