import type { Metadata } from "next";
import "lenis/dist/lenis.css";
import "./globals.css";
import "./versions.css";
import SmoothScroll from "@/components/smooth-scroll";
import { SiteLanguageProvider } from "@/components/site-language";
import { site } from "@/lib/content";

export const metadata: Metadata = {
  title: site.cn,
  description:
    "彼山是一家专注于城市、商业与生活方式的咨询与设计机构，以策划、设计与运营，探索城市与空间的更多可能。",
};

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
