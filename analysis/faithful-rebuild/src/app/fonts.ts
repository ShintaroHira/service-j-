import { Josefin_Sans, Noto_Sans_JP, Raleway } from "next/font/google";
import localFont from "next/font/local";

/*
 * Typefaces of the original site (komikomi-service.com):
 * - Noto Sans JP: all Japanese copy (400 / 600 / 700, 800 on the 404 page)
 * - Raleway 800: the "KOMIKOMI" wordmark
 * - Josefin Sans 700: the large English section labels (PROBLEM, SUPPORT, ...)
 */
export const notoSansJp = Noto_Sans_JP({
  subsets: ["latin"],
  variable: "--font-noto-sans-jp",
  display: "swap",
});

export const raleway = Raleway({
  subsets: ["latin"],
  weight: "800",
  variable: "--font-raleway",
  display: "swap",
});

export const josefinSans = Josefin_Sans({
  subsets: ["latin"],
  weight: "700",
  variable: "--font-josefin-sans",
  display: "swap",
});

/*
 * Icon fonts. Each file is a subset containing only the glyphs the site uses,
 * with the variation axes the original requested (see README → Icons).
 * `display: block` hides the ligature text until the glyphs are ready, the
 * same way the original kept Material Symbols hidden until they had loaded.
 */
export const symbolsOutlined = localFont({
  src: "../fonts/material-symbols-outlined.woff2",
  weight: "100 700",
  variable: "--font-symbols-outlined",
  display: "block",
  preload: true,
  adjustFontFallback: false,
});

export const symbolsRounded = localFont({
  src: "../fonts/material-symbols-rounded.woff2",
  weight: "400",
  variable: "--font-symbols-rounded",
  display: "block",
  preload: true,
  adjustFontFallback: false,
});

export const materialIcons = localFont({
  src: "../fonts/material-icons-subset.woff2",
  weight: "400",
  variable: "--font-material-icons",
  display: "block",
  preload: true,
  adjustFontFallback: false,
});

export const faSolid = localFont({
  src: "../fonts/fa-solid-subset.woff2",
  weight: "900",
  variable: "--font-fa-solid",
  display: "block",
  preload: true,
  adjustFontFallback: false,
});

export const fontVariables = [
  notoSansJp,
  raleway,
  josefinSans,
  symbolsOutlined,
  symbolsRounded,
  materialIcons,
  faSolid,
]
  .map((font) => font.variable)
  .join(" ");
