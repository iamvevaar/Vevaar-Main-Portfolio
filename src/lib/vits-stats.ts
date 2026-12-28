// Every number about Vits that the site quotes. Change it here and nowhere
// else: the blog posts, /about, llms.txt and the AI catalog all read this file.
//
// In a post (content/blog/*.mdx, frontmatter included) write a token:
//   {{vits.effects}}             128
//   {{vits.languages:word}}      nine
//   {{vits.languages:Word}}      Nine      (start of a sentence)
//   {{vits.downloadFonts:round}} 900+      (rounded down to the hundred)
// A token this file doesn't know stops the build, so a typo can't go live.
//
// "named in" means that post also lists the items by name: add the new name
// there when the number changes.
//
// Source of truth for the values: ../vits/web/docs/01-features.md
export const VITS_STATS = {
  // Effects and motion
  transitions: 111,
  transitionCategories: 9,
  effects: 128,
  effectGroups: 11,
  textAnimations: 72,
  filters: 12, // named in glow-color-grading-video-android
  curvePresets: 10, // keyframe curves
  speedCurves: 6, // named in velocity-edit-speed-ramp-android
  lyricStyles: 4, // named in hindi-lyrics-video-android
  captionStyles: 4, // named in add-captions-to-video-android

  // Sound
  soundEffects: 120,
  voices: 13, // named in remove-background-noise-video-android
  voiceLooks: 12, // named in voice-note-video-android
  bubbleStyles: 5, // named in voice-note-video-android

  // Layers and drawing
  blendModes: 16, // named in picture-in-picture-mask-blend-modes-android
  maskShapes: 6, // named in picture-in-picture-mask-blend-modes-android
  gridLooks: 10, // named in grid-overlay-video-android
  pens: 5, // named in draw-on-video-arrows-android
  shapes: 11, // named in draw-on-video-arrows-android

  // Fonts
  builtInFonts: 10, // named in hindi-video-editor-app-hindi-fonts
  builtInHindiFonts: 9, // named in hindi-video-editor-app-hindi-fonts
  downloadFonts: 907,
  downloadFontsHindi: 54, // Devanagari: Hindi and Marathi
  downloadFontsTamil: 14,
  downloadFontsTelugu: 13,
  downloadFontsGujarati: 11,
  downloadFontsKannada: 10,
  downloadFontsBengali: 8,

  // The app
  languages: 9, // named in hindi-video-editor-app-hindi-fonts and others
  indianLanguages: 7,
  downloadMb: 6, // "about 6 MB", as Google Play shows it
} as const;

const WORDS =
  "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty".split(
    " ",
  );

// Puts the numbers into a text that holds {{vits.<name>}} tokens.
export function fillStats(text: string): string {
  return text.replace(/\{\{\s*vits\.([^}]*?)\s*\}\}/g, (token, inner: string) => {
    const [key, format] = inner.split(":");
    if (!Object.hasOwn(VITS_STATS, key))
      throw new Error(`${token}: no "${key}" in src/lib/vits-stats.ts`);
    const n: number = VITS_STATS[key as keyof typeof VITS_STATS];
    // From 21 up, words read worse than digits.
    const word = WORDS[n] ?? String(n);
    switch (format) {
      case undefined:
        return n.toLocaleString("en-US");
      case "word":
        return word;
      case "Word":
        return word[0].toUpperCase() + word.slice(1);
      case "round":
        return n < 100 ? String(n) : `${(Math.floor(n / 100) * 100).toLocaleString("en-US")}+`;
      default:
        throw new Error(`${token}: unknown format "${format}" (use word, Word or round)`);
    }
  });
}
