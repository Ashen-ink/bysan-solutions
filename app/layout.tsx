import type { Metadata } from "next";
import "lenis/dist/lenis.css";
import "./globals.css";
import "./versions.css";
import SmoothScroll from "@/components/smooth-scroll";
import { SiteLanguageProvider } from "@/components/site-language";
import { homeMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = homeMetadata.zh;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="zh-CN" className="antialiased" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "document.documentElement.classList.add('js');history.scrollRestoration='manual';if(location.href.includes('#'))history.replaceState(history.state,'',location.pathname+location.search)",
          }}
        />
      </head>
      <body>
        <SiteLanguageProvider>
          <SmoothScroll>{children}</SmoothScroll>
        </SiteLanguageProvider>
      </body>
    </html>
  );
}
