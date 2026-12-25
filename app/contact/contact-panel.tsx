"use client";

import { CheckIcon, CopyIcon, Cross2Icon } from "@radix-ui/react-icons";
import Image from "next/image";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { useSiteLanguage } from "@/components/site-language";
import SocialLogo from "@/components/social-logo";

// Simplified silhouette of the right-hand peaks in lib/gl/ridgeline.ts.
// The summit sits at x = 0 so it can follow the pointer along the underline.
const ridge = `M-1000 54 H-189 L-187 53 -161 53 -151 47 -143 45 -137 45 -129 41
  -121 33 -117 27 -109 18 -103 19 -101 18 -96 12 -92 10 -80 15 -78 14 -76 15
  -72 20 -70 25 -66 24 -58 24 -54 25 -50 28 -42 27 -38 29 -36 27 -20 18
  -18 16 -14 16 -12 17 -10 16 -4 9 0 6 4 8 6 11 16 20 24 30 30 33 34 33
  36 35 42 38 48 37 52 34 54 35 62 31 70 31 74 29 84 28 96 35 105 36
  111 39 119 39 131 46 135 50 141 54 H1000`;

function followPointer(event: PointerEvent<HTMLAnchorElement>) {
  if (event.pointerType === "touch") return;
  const link = event.currentTarget;
  const { left, width } = link.getBoundingClientRect();
  link.style.setProperty("--summit", `${100 * (event.clientX - left) / width}%`);
}

export default function ContactPanel({ email, xiaohongshu }: { email: string; xiaohongshu: string }) {
  const zh = useSiteLanguage().language === "zh";
  const split = email.indexOf("@") + 1;
  const address = useRef<HTMLSpanElement>(null);
  const [copied, setCopied] = useState<"idle" | "copied" | "select">("idle");

  useEffect(() => {
    if (copied === "idle") return;
    const timer = window.setTimeout(() => setCopied("idle"), 2400);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied("copied");
    } catch {
      if (!address.current) return;
      const range = document.createRange();
      range.selectNodeContents(address.current);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      setCopied("select");
    }
  }

  const copyLabel = copied === "copied" ? (zh ? "已复制" : "Copied")
    : copied === "select" ? (zh ? "请手动复制" : "Copy selected text")
    : zh ? "复制邮箱" : "Copy email";

  return (
    <>
      <div className="contact-composition">
        <div className="contact-caption">
          <h1>{zh ? "联系我们" : "Get in touch"}</h1>
          <button className="contact-copy" type="button" onClick={copyAddress}>
            <span role="status">{copyLabel}</span>
            {copied === "copied" ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}
          </button>
        </div>
        <a className="contact-address" href={`mailto:${email}`}
          onPointerMove={followPointer}
          onPointerLeave={event => event.currentTarget.style.removeProperty("--summit")}>
          <span ref={address} lang="en">{email.slice(0, split)}<wbr />{email.slice(split)}</span>
          <svg className="contact-arrow" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M2 22 22 2 M2 2H22V22" stroke="currentColor" strokeWidth="2.4" />
          </svg>
          <svg className="contact-ridge" viewBox="0 0 1000 60" preserveAspectRatio="none" aria-hidden="true">
            <path d={ridge} vectorEffect="non-scaling-stroke" fill="none" stroke="currentColor" />
          </svg>
        </a>
      </div>
      <footer className="contact-socials">
        <button type="button" popoverTarget="contact-wechat">
          {zh ? "微信公众号" : "WeChat"}<SocialLogo platform="wechat" />
        </button>
        <a href={xiaohongshu} target="_blank" rel="noopener noreferrer">
          {zh ? "小红书" : "RedNote"}<SocialLogo platform="xiaohongshu" />
        </a>
      </footer>
      <aside id="contact-wechat" className="contact-qr" popover="auto">
        <button type="button" popoverTarget="contact-wechat" popoverTargetAction="hide"
          aria-label={zh ? "关闭" : "Close"}>
          <Cross2Icon aria-hidden />
        </button>
        <Image src="/images/research/wechat.png" alt={zh ? "彼山公众号二维码" : "Bysan WeChat QR code"}
          width={409} height={409} unoptimized />
        <p>{zh ? "微信扫码关注彼山" : "Scan to follow Bysan on WeChat"}</p>
      </aside>
    </>
  );
}
