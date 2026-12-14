import localFont from "next/font/local";

export const grotesk = localFont({
  src: "./inter-tight.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--grotesk",
  adjustFontFallback: false,
});
