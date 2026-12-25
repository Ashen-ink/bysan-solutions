"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import { ArrowTopRightIcon } from "@radix-ui/react-icons";
import HomeLink from "@/components/home-link";
import { useSiteLanguage } from "@/components/site-language";
import { drawStill } from "@/lib/gl/ridgeline";

export function AdminHeader({ children }: { children?: ReactNode }) {
  const { language, setLanguage } = useSiteLanguage();
  const zh = language === "zh";
  return (
    <header className="admin-header">
      <HomeLink className="admin-logo" />
      <div className="admin-actions">
        <div role="group" className="admin-lang" aria-label={zh ? "语言" : "Language"}>
          <button type="button" lang="zh-CN" aria-pressed={zh} onClick={() => setLanguage("zh")}>中</button>
          <span aria-hidden="true">/</span>
          <button type="button" lang="en" aria-pressed={!zh} onClick={() => setLanguage("en")}>EN</button>
        </div>
        {children ?? (
          <Link className="admin-action" href="/" prefetch={false}>
            {zh ? "返回首页" : "Home"}<ArrowTopRightIcon aria-hidden />
          </Link>
        )}
      </div>
    </header>
  );
}

export function Ridge() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (canvas.current) drawStill(canvas.current);
  }, []);
  return <canvas ref={canvas} className="admin-ridge" width={2400} height={780} aria-hidden="true" />;
}
