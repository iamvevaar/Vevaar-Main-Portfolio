import { getAllPosts } from "@/lib/blog";
import { SITE } from "@/lib/site";
import { fillStats } from "@/lib/vits-stats";

// llms.txt for AI tools. The intro, products and contact are hand-written;
// the Writing list is built from the posts, so a new post lands here on the
// next deploy without anyone remembering to add it.
export const dynamic = "force-static";

const HEAD = `# Vevaar — Gautam (iamvevaar)

> Gautam Suthar, an Indian developer: founder of Vevaar and maker of Vits
> ("Vits by Vevaar"), a free video editor for Android made in India. Creative
> Software Engineer and Full Stack Engineer at AstroSure, based in Chennai.
> Designer and frontend developer hybrid who is comfortable across the backend.
> Builds in public and writes engineering notes with working code.

Also known as: Vevaar, iamvevaar, वेवार.

## Who he is

- **Current role:** Full Stack Engineer at AstroSure (Chennai, since June 2024).
  Built revenue-generating microsites and the Agastya chatbot, which serves
  2,500+ daily active users. Work spans payments (Razorpay), rate limiting,
  influencer onboarding, and CI/CD.
- **Self-described title:** Creative Software Engineer — design in one hand,
  code in the other.
- **Previously:** Jr. Software Developer at Value At Void (Dubai, HireHive);
  Frontend Intern at Flooid (Bengaluru, HerKey React to Next.js migration).
- **Works in:** React, Next.js, TypeScript, Tailwind CSS, Three.js, design
  engineering, developer experience, technical writing.

## Products

- [Vits](https://vits.vevaar.com/) (on Google Play as "VITS Mobile Video Editor"): A free video editor for Android, made in
  India. {{vits.transitions}} transitions, {{vits.effects}} effects, {{vits.soundEffects}} sound effects, keyframes, green screen,
  camera tracking, a one-tap dance cam, beat detection, brand kits and
  letter-by-letter text in {{vits.indianLanguages}} Indian languages (plus Spanish). Works offline, no
  sign-in, no watermark, about {{vits.downloadMb}} MB. On [Google Play](https://play.google.com/store/apps/details?id=com.vits.app).
- [FFmcpeg](https://ffmcpeg.vevaar.com/): A GUI-based MCP for FFmpeg. All of
  FFmpeg's power for video work, without writing a single command. Source at
  [github.com/iamvevaar/FFmcpeg](https://github.com/iamvevaar/FFmcpeg), and a
  [demo](https://youtu.be/Be9bmZHEjhw).
- [Life at GITS](https://lifeatgits.vevaar.com/): An interactive infinite canvas
  of life at GITS. Pan, zoom, and fly through it.
- [CampusAI](https://campusai.vevaar.com/): Currently building. An AI senior that
  knows your university, your syllabus, and your deadlines.
- [X-Fathom](https://x-fathom.vevaar.com/): Chrome extension for an enhanced,
  immersive Fathom experience. Live on the
  [Chrome Web Store](https://chromewebstore.google.com/detail/x-fathom/ephnakeihcedogcajbfodoenjhangmhg).

`;

const TAIL = `## Contact

- Email: iamvevaar@gmail.com
- GitHub: https://github.com/iamvevaar
- LinkedIn: https://www.linkedin.com/in/vevaar/
- X: https://x.com/gautammsuthar
`;

export function GET() {
  const posts = getAllPosts()
    .map((p) => `- [${p.title}](${SITE.url}/blog/${p.slug}):\n  ${p.description}`)
    .join("\n");
  const writing = `## Writing

Build-in-public engineering notes, newest first. Each post ships with a
plain-markdown companion for agents and LLMs.

- [Blog index](${SITE.url}/blog)
- [RSS feed](${SITE.url}/blog/rss.xml)
${posts}

`;
  return new Response(fillStats(HEAD) + writing + TAIL, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
