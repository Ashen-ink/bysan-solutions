"use client";

import { useEffect, useState } from "react";
import { ArrowTopRightIcon, ArrowUpIcon, CheckIcon, CopyIcon } from "@radix-ui/react-icons";
import { contact } from "@/lib/content";
import Landscape from "./landscape";

function EmailCopy() {
  const [state, setState] = useState<"copy" | "done" | "manual">("copy");
  useEffect(() => {
    if (state === "copy") return;
    const timer = setTimeout(() => setState("copy"), 2200);
    return () => clearTimeout(timer);
  }, [state]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(contact.email);
      setState("done");
    } catch {
      const range = document.createRange();
      range.selectNodeContents(document.getElementById("studio-email")!);
      window.getSelection()?.removeAllRanges();
      window.getSelection()?.addRange(range);
      setState("manual");
    }
  }
  return (
    <button type="button" className="copy-address" onClick={copy} aria-label="复制邮箱地址">
      {state === "done" ? <CheckIcon /> : <CopyIcon />}
      <span role="status">{state === "done" ? "已复制" : state === "manual" ? "请手动复制" : ""}</span>
    </button>
  );
}

export function StudioFooter() {
  return (
    <footer className="studio-footer" id="contact">
      <Landscape />
      <div className="studio-grid shoreline">
        <a className="studio-link" href={contact.socials[0].href!} target="_blank" rel="noreferrer">
          小红书 <ArrowTopRightIcon />
        </a>
        <div className="footer-mail">
          <a id="studio-email" className="studio-link" href={`mailto:${contact.email}`}>{contact.email}</a>
          <EmailCopy />
        </div>
        <a href="#top" className="studio-link">返回顶部 <ArrowUpIcon /></a>
      </div>
    </footer>
  );
}
