"use client";
import { motion, useReducedMotion } from "motion/react";

// One Vits speed curve preset, drawn as the app shapes it: speed on a log scale
// (0.1x at the bottom, 10x at the top), eased between points with a smoothstep in
// log space (vits core/timeline SpeedSpec.Curve). A dot runs along the curve in
// output time, so it rushes where the clip is fast and crawls where it's slow.
const PRESETS = {
  montage: [[0, 1], [0.3, 1], [0.42, 5], [0.58, 0.3], [0.7, 1], [1, 1]],
  hero: [[0, 1], [0.2, 5], [0.5, 0.25], [0.8, 5], [1, 1]],
  bullet: [[0, 5], [0.3, 5], [0.45, 0.2], [0.55, 0.2], [0.7, 5], [1, 5]],
  jumpcut: [[0, 1], [0.38, 1], [0.5, 8], [0.62, 1], [1, 1]],
  flashin: [[0, 5], [0.35, 5], [0.6, 1], [1, 1]],
  flashout: [[0, 1], [0.4, 1], [0.65, 5], [1, 5]],
} as const;

export type SpeedPresetName = keyof typeof PRESETS;

const W = 132;
const H = 56;
const PAD = 5;
const N = 120;

function speedAt(pts: readonly (readonly number[])[], x: number) {
  if (x <= 0) return pts[0][1];
  if (x >= 1) return pts[pts.length - 1][1];
  let i = 1;
  while (pts[i][0] < x) i++;
  const [x0, a] = pts[i - 1];
  const [x1, b] = pts[i];
  const t = (x - x0) / (x1 - x0);
  const s = t * t * (3 - 2 * t);
  return Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * s);
}

// log10(speed) runs -1..1 for 0.1x..10x
const yOf = (speed: number) => PAD + ((1 - Math.log10(speed)) / 2) * (H - 2 * PAD);
const xOf = (x: number) => PAD + x * (W - 2 * PAD);

function build(name: SpeedPresetName) {
  const pts = PRESETS[name];
  const xs: number[] = [];
  const ys: number[] = [];
  const out: number[] = [0];
  for (let i = 0; i <= N; i++) {
    const x = i / N;
    const s = speedAt(pts, x);
    xs.push(xOf(x));
    ys.push(yOf(s));
    if (i > 0) out.push(out[i - 1] + 1 / N / ((s + speedAt(pts, (i - 1) / N)) / 2));
  }
  const total = out[N];
  const times = out.map((t) => t / total);
  const d = xs.map((x, i) => `${i ? "L" : "M"}${x.toFixed(1)},${ys[i].toFixed(1)}`).join(" ");
  return { xs, ys, times, d };
}

const CACHE = Object.fromEntries(
  (Object.keys(PRESETS) as SpeedPresetName[]).map((k) => [k, build(k)]),
) as Record<SpeedPresetName, ReturnType<typeof build>>;

export function SpeedCurve({ preset, label }: { preset: SpeedPresetName; label: string }) {
  const reduce = useReducedMotion();
  const { xs, ys, times, d } = CACHE[preset];
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      width={W}
      height={H}
      role="img"
      aria-label={label}
      className="block shrink-0"
    >
      <line x1={PAD} x2={W - PAD} y1={yOf(1)} y2={yOf(1)} stroke="rgba(255,255,255,0.18)" strokeDasharray="3 3" />
      <text x={W - PAD} y={yOf(1) - 3} textAnchor="end" fontSize={8} fill="rgba(255,255,255,0.4)" fontFamily="monospace">
        1×
      </text>
      <path d={d} fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth={1.6} strokeLinejoin="round" />
      {reduce ? (
        <circle cx={xs[0]} cy={ys[0]} r={3.5} fill="#A0FF00" />
      ) : (
        <motion.circle
          r={3.5}
          fill="#A0FF00"
          initial={{ cx: xs[0], cy: ys[0] }}
          animate={{ cx: xs, cy: ys }}
          transition={{ duration: 2.6, times, ease: "linear", repeat: Infinity, repeatDelay: 0.5 }}
        />
      )}
    </svg>
  );
}
