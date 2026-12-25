"use client";

import Link from "next/link";
import { ArrowRightIcon } from "@radix-ui/react-icons";
import { useSiteLanguage } from "@/components/site-language";
import { AdminHeader, Ridge } from "../../admin/chrome";

export default function InvalidShare() {
  const zh = useSiteLanguage().language === "zh";
  return (
    <main className="admin-page admin-gate">
      <AdminHeader />
      <div className="admin-gate-content">
        <h1>{zh ? "链接已失效" : "Link unavailable"}</h1>
        <div className="admin-invalid">
          <p>{zh ? "请联系分享人获取新链接，或继续浏览公开作品。" : "Ask the sender for a new link or browse our public portfolio."}</p>
          <Link className="admin-submit" href="/projects" prefetch={false}>
            {zh ? "浏览公开作品" : "Browse projects"}<ArrowRightIcon aria-hidden />
          </Link>
        </div>
      </div>
      <Ridge />
    </main>
  );
}
