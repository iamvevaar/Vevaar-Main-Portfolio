import { getAllPosts } from "@/lib/blog";
import { SITE } from "@/lib/site";

// RSS 2.0 feed of every post, newest first. Feed readers and Bing pick up new
// posts from here; the blog pages link to it from <head>.
export const dynamic = "force-static";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function GET() {
  const posts = getAllPosts();
  const items = posts
    .map((p) => {
      const url = `${SITE.url}/blog/${p.slug}`;
      return `    <item>
      <title>${esc(p.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${esc(p.description)}</description>
      <pubDate>${new Date(p.date).toUTCString()}</pubDate>
      <dc:creator>${esc(SITE.personName)}</dc:creator>
${p.tags.map((t) => `      <category>${esc(t)}</category>`).join("\n")}
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>Vevaar blog</title>
    <link>${SITE.url}/blog</link>
    <description>Build-in-public notes by ${esc(SITE.personName)}: Vits, the free Android video editor made in India, and engineering.</description>
    <language>en</language>
    <lastBuildDate>${new Date(posts[0]?.updated ?? posts[0]?.date ?? Date.now()).toUTCString()}</lastBuildDate>
    <atom:link href="${SITE.url}/blog/rss.xml" rel="self" type="application/rss+xml"/>
${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
