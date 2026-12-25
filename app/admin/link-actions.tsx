"use client";

import { useEffect, useId, useState } from "react";
import { useSiteLanguage } from "@/components/site-language";

type Props = { id: string; active: boolean; onRevoke: () => void; onDelete: () => void };

export default function LinkActions({ id, active, onRevoke, onDelete }: Props) {
  const zh = useSiteLanguage().language === "zh";
  const region = useId();
  const [address, setAddress] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<"network" | "manual" | "unavailable" | null>(null);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function readAddress() {
    const response = await fetch("/api/admin/links/" + id, { cache: "no-store" });
    if (response.status === 401) {
      window.location.replace("/admin/login");
      return;
    }
    if (response.status === 409) {
      setAddress("");
      if ((await response.json()).error === "inactive") window.location.reload();
      else setError("unavailable");
      return;
    }
    if (!response.ok) throw new Error();
    return window.location.origin + (await response.json()).path;
  }

  async function handle(action: "show" | "copy") {
    setError(null);
    if (action === "show" && address) return setAddress("");
    setBusy(true);
    try {
      const url = address || await readAddress();
      if (!url) return;
      if (action === "show") return setAddress(url);
      try {
        await navigator.clipboard.writeText(url);
        setCopied(true);
      } catch {
        setAddress(url);
        setError("manual");
      }
    } catch {
      setError("network");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="admin-row-actions">
        {active && (
          <>
            <button type="button" aria-expanded={!!address} aria-controls={address ? region : undefined}
              disabled={busy} onClick={() => handle("show")}>
              {address ? (zh ? "收起" : "Hide") : (zh ? "查看" : "Show")}
            </button>
            <button type="button" disabled={busy} onClick={() => handle("copy")} aria-live="polite">
              {copied ? (zh ? "已复制" : "Copied") : (zh ? "复制" : "Copy")}
            </button>
            <button type="button" aria-haspopup="dialog" onClick={onRevoke}>{zh ? "撤销" : "Revoke"}</button>
          </>
        )}
        <button type="button" aria-haspopup="dialog" onClick={onDelete}>{zh ? "删除" : "Delete"}</button>
      </div>
      {active && (address || error) && (
        <div id={region} className="admin-row-url" role="status">
          {address && <code dir="ltr" tabIndex={0}>{address}</code>}
          {error && <p>{error === "manual" ? (zh ? "请手动复制上方链接。" : "Copy the link above manually.")
            : error === "unavailable" ? (zh ? "原地址无法取回，请生成新链接。" : "The original address is unavailable. Create a new link.")
            : (zh ? "读取失败，请重试。" : "Could not load the link. Try again.")}</p>}
        </div>
      )}
    </>
  );
}
