import fs from "fs";
import path from "path";
import { ImageResponse } from "next/og";
import { getAllPosts } from "@/lib/blog";

// Share card for every post: WhatsApp, LinkedIn, X and Slack show this when a
// post link is pasted. Built at deploy time from the post's own frontmatter.
// Posts tagged "Vits" get the app card (volt panel + download line); the rest
// get the plain Vevaar card.
export const alt = "Vevaar blog post";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const asset = (f: string) => fs.readFileSync(path.join(process.cwd(), "assets", f));
const png = (f: string) => `data:image/png;base64,${asset(f).toString("base64")}`;

// Urbanist is the Vits brand font (static instances cut from the app's
// variable font). Poppins Bold covers Devanagari, so it is the fallback.
const FONTS = [
  { name: "Urbanist", data: asset("fonts/Urbanist-ExtraBold.ttf"), weight: 800 as const, style: "normal" as const },
  { name: "Urbanist", data: asset("fonts/Urbanist-SemiBold.ttf"), weight: 600 as const, style: "normal" as const },
  { name: "Poppins", data: asset("fonts/Poppins-Bold.ttf"), weight: 700 as const, style: "normal" as const },
];

const VOLT = "#A0FF00";
const INK = "#0E0E0D";
const MUTED = "rgba(255,255,255,0.55)";

// The card renderer can't shape Devanagari conjuncts (क्ष comes out as क् + ष),
// so a Hindi word gets a HarfBuzz-shaped SVG from assets/og-devanagari when one
// exists. Make one with:
//   hb-view assets/fonts/Poppins-Bold.ttf "<word>" --font-size=100 \
//     --output-format=svg --foreground=FFFFFF --background=00000000 \
//     --margin=0 -o "assets/og-devanagari/<word>.svg"
const DEVANAGARI_DIR = path.join(process.cwd(), "assets/og-devanagari");

function shapedWord(word: string, fontSize: number, lineHeight: number) {
  const m = word.match(/[\u0900-\u097F]+/);
  if (!m) return null;
  const file = path.join(DEVANAGARI_DIR, `${m[0]}.svg`);
  if (!fs.existsSync(file)) return null;
  const svg = fs.readFileSync(file, "utf-8");
  const [, w, h] = svg.match(/width="([\d.]+)" height="([\d.]+)"/) ?? [];
  const scale = fontSize / 100;
  const height = Number(h) * scale;
  const before = word.slice(0, m.index);
  const after = word.slice(m.index! + m[0].length);
  return (
    <span style={{ display: "flex", alignItems: "center" }}>
      {before}
      <img
        src={`data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`}
        width={Number(w) * scale}
        height={height}
        style={{ margin: `${-(height - fontSize * lineHeight) / 2}px 0` }}
      />
      {after}
    </span>
  );
}

function Title({ text, fontSize, lineHeight }: { text: string; fontSize: number; lineHeight: number }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", fontSize, lineHeight, letterSpacing: -1 }}>
      {text.split(" ").map((word, i) => (
        <span key={i} style={{ display: "flex", marginRight: fontSize * 0.24 }}>
          {shapedWord(word, fontSize, lineHeight) ?? word}
        </span>
      ))}
    </div>
  );
}

function VitsCard({ title }: { title: string }) {
  const fontSize = title.length > 90 ? 46 : title.length > 60 ? 54 : 64;
  return (
    <div style={{ display: "flex", width: "100%", height: "100%", fontFamily: "Urbanist, Poppins" }}>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 420, background: VOLT, color: INK, padding: "52px 48px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <img src={png("vits-icon.png")} width={76} height={76} style={{ borderRadius: 18 }} />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 46, fontWeight: 800, letterSpacing: -1, lineHeight: 1 }}>vits</span>
            <span style={{ fontSize: 19, fontWeight: 600 }}>mobile video editor</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <span style={{ fontSize: 56, fontWeight: 800, letterSpacing: -1.5, lineHeight: 1.02 }}>Download Vits free.</span>
          <span style={{ fontSize: 24, fontWeight: 600 }}>On Google Play now</span>
        </div>
        <span style={{ fontSize: 19, fontWeight: 600 }}>no watermark · offline · no sign-in</span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1, background: INK, color: "white", padding: "52px 64px", position: "relative", overflow: "hidden" }}>
        {/* The app itself, faded in behind the title. */}
        <div style={{ display: "flex", position: "absolute", right: -40, top: 40, width: 400, height: 640, overflow: "hidden", borderRadius: 40, border: "6px solid #2a2a28", opacity: 0.45 }}>
          <img src={png("vits-screen.png")} width={618} height={1100} style={{ marginTop: -300, marginLeft: -100 }} />
        </div>
        <div style={{ display: "flex", position: "absolute", left: 0, top: 0, width: 780, height: 630, backgroundImage: "linear-gradient(90deg, #0E0E0D 25%, rgba(14,14,13,0.45) 65%, rgba(14,14,13,0) 100%)" }} />

        <span style={{ fontSize: 24, fontWeight: 600, color: MUTED }}>vevaar.com/blog</span>
        <div style={{ display: "flex", fontWeight: 800 }}>
          <Title text={title} fontSize={fontSize} lineHeight={1.1} />
        </div>
        <span style={{ fontSize: 22, fontWeight: 600, color: MUTED }}>Made in India</span>
      </div>
    </div>
  );
}

function PlainCard({ title, date }: { title: string; date: string }) {
  const fontSize = title.length > 90 ? 54 : title.length > 60 ? 62 : 72;
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "64px 72px",
        backgroundColor: "#050505",
        backgroundImage:
          "radial-gradient(circle at 85% 10%, rgba(168,85,247,0.35), transparent 55%), radial-gradient(circle at 0% 100%, rgba(59,130,246,0.25), transparent 50%)",
        color: "white",
        fontFamily: "Poppins",
      }}
    >
      <span style={{ fontSize: 26, color: "rgba(255,255,255,0.6)" }}>vevaar.com/blog</span>
      <Title text={title} fontSize={fontSize} lineHeight={1.18} />
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: "rgba(255,255,255,0.6)" }}>
        <span>Gautam Suthar · Vevaar</span>
        <span>{date}</span>
      </div>
    </div>
  );
}

export function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getAllPosts().find((p) => p.slug === slug);
  const title = post?.title ?? "Vevaar";
  const date = post?.date
    ? new Date(post.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
    : "";

  return new ImageResponse(
    post?.tags.includes("Vits") ? <VitsCard title={title} /> : <PlainCard title={title} date={date} />,
    { ...size, fonts: FONTS },
  );
}
