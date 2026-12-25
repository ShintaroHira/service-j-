import { Josefin_Sans, Noto_Sans_JP, Noto_Serif_JP, Raleway } from "next/font/google";
import localFont from "next/font/local";

/*
 * Typefaces of the original site (komikomi-service.com):
 * - Noto Sans JP: all Japanese copy (400 / 600 / 700, 800 on the 404 page)
 * - Raleway 800: the original "KOMIKOMI" wordmark; since the client's logo
 *   replaced it, only the name in small type (COMPARE on phones, /brochure)
 * - Josefin Sans 700: small English labels, now only in the service guide (/brochure)
 * Added in the redesign:
 * - Noto Serif JP 800: the FEATURE section's point numbers
 * - Yusei Magic: the FAQ section's title and marks (a local subset)
 */
export const notoSansJp = Noto_Sans_JP({
  subsets: ["latin"],
  variable: "--font-noto-sans-jp",
  display: "swap",
});

// Google serves Japanese in unicode-range slices, so the browser downloads
// only the slices it needs. Not preloaded: the numbers sit below the hero.
export const notoSerifJp = Noto_Serif_JP({
  weight: "800",
  variable: "--font-noto-serif-jp",
  display: "swap",
  preload: false,
});

export const raleway = Raleway({
  subsets: ["latin"],
  weight: "800",
  variable: "--font-raleway",
  display: "swap",
  preload: false,
});

export const josefinSans = Josefin_Sans({
  subsets: ["latin"],
  weight: "700",
  variable: "--font-josefin-sans",
  display: "swap",
  preload: false,
});

// The handwriting of the FAQ's title and of its ？/！ marks: only the glyphs of
// 「よくある質問」, ？ and ！ (see README → FAQ section). Not preloaded: the FAQ
// is at the end of the home page.
export const yuseiMagic = localFont({
  src: "../fonts/yusei-magic-subset.woff2",
  weight: "400",
  variable: "--font-yusei-magic",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});

export const fontVariables = [
  notoSansJp,
  notoSerifJp,
  raleway,
  josefinSans,
  yuseiMagic,
]
  .map((font) => font.variable)
  .join(" ");
