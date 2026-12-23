"use client";

import { ArrowTopRightIcon, CheckIcon, CopyIcon, Cross2Icon, ViewGridIcon } from "@radix-ui/react-icons";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useSiteLanguage } from "@/components/site-language";
import { assetUrl } from "@/lib/asset-url";

const gathering = assetUrl("/projects/26-彼屯Between·上海/配图/035-演讲分享.jpg");

export default function ContactPanel({ email, xiaohongshu }: { email: string; xiaohongshu: string }) {
  const zh = useSiteLanguage().language === "zh";
  const address = useRef<HTMLAnchorElement>(null);
  const wechat = useRef<HTMLButtonElement>(null);
  const [copied, setCopied] = useState<"idle" | "copied" | "select">("idle");
  const [showCode, setShowCode] = useState(false);

  useEffect(() => {
    if (copied === "idle") return;
    const timer = window.setTimeout(() => setCopied("idle"), 2400);
    return () => window.clearTimeout(timer);
  }, [copied]);

  useEffect(() => {
    if (!showCode) return;
    function onEscape(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      setShowCode(false);
      wechat.current?.focus({ preventScroll: true });
    }
    window.addEventListener("keydown", onEscape);
    return () => window.removeEventListener("keydown", onEscape);
  }, [showCode]);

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

  const copyLabel = zh ? "复制邮箱地址" : "Copy email address";
  const status = copied === "copied" ? (zh ? "已复制" : "Copied")
    : copied === "select" ? (zh ? "请手动复制" : "Copy the selected address") : "";

  return (
    <>
      <div className="contact-composition">
        <h1 className="contact-title" aria-label={zh ? "联系我们" : "Get in touch"}>
          <span>{zh ? "联系" : "Get in"}</span>{!zh && " "}
          <span>{zh ? "我们" : "touch"}</span>
        </h1>
        <div className="contact-picture" data-code={showCode}>
          <Image src="/images/research/between-lounge.jpg" fill alt="" loading="eager"
            fetchPriority="high" unoptimized draggable={false} />
          <Image className="contact-gathering" src={gathering} fill alt="" loading="eager"
            fetchPriority="low" unoptimized draggable={false} />
          <figure className="contact-qr" id="contact-wechat" aria-hidden={!showCode}>
            <Image src="/images/research/wechat.png" alt={zh ? "彼山公众号二维码" : "Bysan WeChat QR code"}
              width={409} height={409} loading="eager" fetchPriority="low" unoptimized />
            <figcaption>{zh ? "微信扫码关注彼山" : "Scan to follow Bysan on WeChat"}</figcaption>
          </figure>
        </div>
      </div>
      <footer className="contact-actions">
        <div className="contact-email">
          <a className="contact-address" href={`mailto:${email}`} ref={address} lang="en">{email}</a>
          <button className="contact-copy" type="button" onClick={copyAddress}
            aria-label={copyLabel} title={copyLabel}>
            {copied === "copied" ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}
            <span role="status">{status}</span>
          </button>
        </div>
        <div className="contact-socials">
          <button ref={wechat} type="button" aria-expanded={showCode} aria-controls="contact-wechat"
            onClick={() => setShowCode(open => !open)}>
            {zh ? "微信公众号" : "WeChat"}
            {showCode ? <Cross2Icon aria-hidden /> : <ViewGridIcon aria-hidden />}
          </button>
          <a href={xiaohongshu} target="_blank" rel="noopener noreferrer">
            {zh ? "小红书" : "RedNote"}<ArrowTopRightIcon aria-hidden />
          </a>
        </div>
      </footer>
    </>
  );
}
