import type { Metadata } from "next";
import { Suspense } from "react";
import "lenis/dist/lenis.css";
import "./globals.css";
import SmoothScroll from "@/components/smooth-scroll";
import EditionControl from "@/components/edition-control";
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
          <Suspense fallback={null}>
            <EditionControl />
          </Suspense>
        </SiteLanguageProvider>
      </body>
    </html>
  );
}
