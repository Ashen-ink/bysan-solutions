"use client";

import { CheckIcon, CopyIcon } from "@radix-ui/react-icons";
import { useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { useSiteLanguage } from "@/components/site-language";
import { linkExpiry, maxNoteLength, type Duration, type ShareLink } from "@/lib/admin/links";

function localDate(ms: number) {
  const date = new Date(ms);
  return new Date(ms - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

type Props = {
  now: number;
  links: ShareLink[];
  displayTime: Intl.DateTimeFormat;
  onCreate: (link: ShareLink) => void;
  onClose: () => void;
};

export default function NewLink({ now, links, displayTime, onCreate, onClose }: Props) {
  const zh = useSiteLanguage().language === "zh";
  const [duration, setDuration] = useState<Duration>("week");
  const [custom, setCustom] = useState("");
  const [note, setNote] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<"time" | "network" | null>(null);
  const [result, setResult] = useState<{ id: string; url: string } | null>(null);
  const [copy, setCopy] = useState<"idle" | "copied" | "manual">("idle");
  const address = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
  }, []);

  const options = [
    ["day", zh ? "1 天" : "1 day"],
    ["week", zh ? "7 天" : "7 days"],
    ["custom", zh ? "自定义" : "Custom"],
  ] as const;

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const expiresAt = linkExpiry(duration, Date.parse(custom), Date.now());
    if (!expiresAt) return setError("time");
    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/links", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note, duration, expiresAt }),
      });
      if (response.status === 401) return window.location.replace("/admin/login");
      if (response.status === 400) return setError("time");
      if (!response.ok) throw new Error();
      const data: { link: ShareLink; path: string } = await response.json();
      setResult({ id: data.link.id, url: window.location.origin + data.path });
      onCreate(data.link);
    } catch {
      setError("network");
    } finally {
      setPending(false);
    }
  }

  async function copyLink(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopy("copied");
    } catch {
      address.current?.select();
      setCopy("manual");
    }
  }

  const created = result && links.find(link => link.id === result.id && link.revokedAt === null && link.expiresAt > now);
  const close = () => dialog.current?.close();
  return (
    <dialog ref={dialog} className="admin-dialog admin-create" aria-labelledby="new-link-title" data-lenis-prevent
      onCancel={event => { if (pending) event.preventDefault(); }} onClose={onClose}>
      {result ? (
        <>
          <h2 id="new-link-title" aria-live="polite">
            {created ? (zh ? "链接已生成" : "Link created") : (zh ? "链接已失效" : "Link unavailable")}
          </h2>
          {created && (
            <>
              {created.note && <p className="admin-recipient">{created.note}</p>}
              <p className="admin-note">
                {zh ? "有效至 " : "Expires "}
                <time dateTime={new Date(created.expiresAt).toISOString()}>{displayTime.format(created.expiresAt)}</time>
              </p>
              <input ref={address} className="admin-url" readOnly value={result.url} onFocus={event => event.target.select()}
                aria-label={zh ? "分享链接" : "Share link"} dir="ltr" />
              <button type="button" className="admin-submit" autoFocus onClick={() => copyLink(result.url)}>
                <span role="status">{copy === "copied" ? (zh ? "已复制" : "Copied") : copy === "manual"
                  ? (zh ? "请手动复制" : "Copy the selected text") : (zh ? "复制链接" : "Copy link")}</span>
                {copy === "copied" ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}
              </button>
              <p className="admin-note">{zh ? "有效期内可随时在列表中查看和复制。" : "You can view and copy this link in the list until it expires."}</p>
            </>
          )}
          <button type="button" className="admin-finish" onClick={close}>
            {zh ? "完成" : "Done"}
          </button>
        </>
      ) : (
        <form onSubmit={create} method="post" action="/api/admin/links">
          <h2 id="new-link-title">{zh ? "生成新链接" : "Create link"}</h2>
          <div className="admin-field">
            <input aria-label={zh ? "备注（选填）" : "Note (optional)"} autoComplete="off" disabled={pending}
              value={note} maxLength={maxNoteLength} placeholder={zh ? "收件人或备注（选填）" : "Recipient or note (optional)"}
              onChange={event => setNote(event.target.value)} />
          </div>
          <fieldset disabled={pending}>
            <legend>{zh ? "有效期" : "Valid for"}</legend>
            <div className="admin-duration">
              {options.map(([key, label]) => (
                <button key={key} type="button" aria-pressed={duration === key} onClick={() => {
                  setError(null);
                  setDuration(key);
                  if (key === "custom" && !custom) setCustom(localDate(Date.now() + 86_400_000));
                }}>{label}</button>
              ))}
            </div>
            {duration === "custom" && (
              <div className="admin-field">
                <input type="datetime-local" value={custom} aria-label={zh ? "过期时间" : "Expires at"}
                  min={localDate(now + 60_000)} required
                  onChange={event => { setCustom(event.target.value); setError(null); }} />
              </div>
            )}
          </fieldset>
          <p className="admin-message" role="status">
            {error === "time" ? (zh ? "请选择未来的时间。" : "Choose a future date and time.")
              : error === "network" ? (zh ? "未能生成链接，请重试。" : "Could not create a link. Please try again.") : ""}
          </p>
          <div className="admin-dialog-actions">
            <button type="button" onClick={close} disabled={pending}>{zh ? "取消" : "Cancel"}</button>
            <button type="submit" className="admin-submit" disabled={pending}>
              {pending ? (zh ? "正在生成…" : "Creating…") : (zh ? "生成链接" : "Create link")}
            </button>
          </div>
          <p className="admin-note">{zh ? "有效期内可重复访问。当前链接仅供本机预览。" : "Reusable until expiry. Links work on this computer only."}</p>
        </form>
      )}
    </dialog>
  );
}
