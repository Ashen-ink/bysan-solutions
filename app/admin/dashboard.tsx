"use client";

import { PlusIcon } from "@radix-ui/react-icons";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useSiteLanguage } from "@/components/site-language";
import PageMetadata from "@/components/page-metadata";
import { EditionMenu } from "@/components/edition-control";
import { linkStatus, type ShareLink } from "@/lib/admin/links";
import { AdminHeader } from "./chrome";
import LinkActions from "./link-actions";
import NewLink from "./new-link";

const subscribe = () => () => {};
const localZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
const serverZone = () => "UTC";
type Confirmation = { link: ShareLink; action: "revoke" | "delete" };

export default function Dashboard({ initialLinks, initialTime }: { initialLinks: ShareLink[]; initialTime: number }) {
  const zh = useSiteLanguage().language === "zh";
  const [links, setLinks] = useState(initialLinks);
  const [now, setNow] = useState(initialTime);
  const [creating, setCreating] = useState(false);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const deleting = confirmation?.action === "delete";
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const revision = useRef(0);
  const zone = useSyncExternalStore(subscribe, localZone, serverZone);
  const displayTime = new Intl.DateTimeFormat("sv-SE", {
    timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
  });
  const labels = zh
    ? { active: "有效", expired: "已过期", revoked: "已撤销" }
    : { active: "Active", expired: "Expired", revoked: "Revoked" };

  useEffect(() => {
    const next = links.reduce((time, link) =>
      linkStatus(link, now) === "active" ? Math.min(time, link.expiresAt) : time, now + 60_000);
    const timeout = setTimeout(() => setNow(Date.now()), Math.max(0, next - Date.now()));
    return () => clearTimeout(timeout);
  }, [links, now]);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    async function refresh() {
      if (document.hidden) return;
      const start = ++revision.current;
      try {
        const response = await fetch("/api/admin/links", { cache: "no-store", signal });
        if (response.status === 401) return window.location.replace("/admin/login");
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (start === revision.current) {
          setLinks(data.links);
          setNow(data.now);
        }
      } catch {
        if (!signal.aborted) setFailed(true);
      }
    }
    document.addEventListener("visibilitychange", refresh, { signal });
    window.addEventListener("pageshow", refresh, { signal });
    return () => controller.abort();
  }, []);

  async function logout() {
    setFailed(false);
    setBusy(true);
    try {
      const response = await fetch("/api/admin/logout", { method: "POST" });
      if (response.ok || response.status === 401) return window.location.replace("/admin/login");
      throw new Error();
    } catch {
      setFailed(true);
      setBusy(false);
    }
  }

  function confirm(link: ShareLink, action: Confirmation["action"]) {
    setFailed(false);
    setConfirmation({ link, action });
    dialog.current?.showModal();
  }

  async function applyAction() {
    if (!confirmation || busy) return;
    const { id } = confirmation.link;
    setFailed(false);
    setBusy(true);
    try {
      const response = await fetch("/api/admin/links/" + id + (deleting ? "/record" : ""), { method: "DELETE" });
      if (response.status === 401) return window.location.replace("/admin/login");
      if (response.status === 404 || response.status === 409) return window.location.reload();
      if (!response.ok) throw new Error();
      const { revokedAt } = await response.json();
      revision.current++;
      if (deleting) {
        setLinks(rows => rows.filter(row => row.id !== id));
      } else {
        setNow(revokedAt);
        setLinks(rows => rows.map(row => row.id === id ? { ...row, revokedAt } : row));
      }
      dialog.current?.close();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  const error = failed && <p className="admin-message" role="alert">{zh ? "操作失败，请重试。" : "Something went wrong. Try again."}</p>;
  return (
    <main className="admin-page admin-dashboard">
      <PageMetadata zh={{ title: "分享链接 · 彼山", description: "管理作品集分享链接" }}
        en={{ title: "Share links · Bysan Solutions", description: "Manage portfolio links" }} />
      <AdminHeader>
        <EditionMenu page="/admin" />
        <button type="button" className="admin-action" disabled={busy} onClick={logout}>
          {zh ? "退出登录" : "Sign out"}
        </button>
      </AdminHeader>
      <section className="admin-history" aria-label={zh ? "链接记录" : "Link history"}>
        <div className="admin-row admin-labels">
          <span>{zh ? "备注" : "Note"}</span>
          <span>{zh ? "创建时间" : "Created"}</span>
          <span>{zh ? "过期时间" : "Expires"}</span>
          <span>{zh ? "状态" : "Status"}</span>
          <button type="button" className="admin-new-link" aria-haspopup="dialog"
            disabled={busy} onClick={() => setCreating(true)}>
            <PlusIcon aria-hidden />{zh ? "生成新链接" : "Create link"}
          </button>
        </div>
        {!confirmation && error}
        <ul>
          {links.map(link => {
            const state = linkStatus(link, now);
            return (
              <li className="admin-row" key={link.id}>
                <span className="admin-recipient">{link.note || (zh ? "无备注" : "Untitled")}</span>
                {[link.createdAt, link.expiresAt].map((date, index) => (
                  <time dateTime={new Date(date).toISOString()} key={date}>
                    <span>{index ? (zh ? "到期" : "Expires") : (zh ? "创建" : "Created")}</span>
                    {displayTime.format(date)}
                  </time>
                ))}
                <span className="admin-state" data-state={state}>{labels[state]}</span>
                <LinkActions key={state} id={link.id} active={state === "active"}
                  onRevoke={() => confirm(link, "revoke")} onDelete={() => confirm(link, "delete")} />
              </li>
            );
          })}
        </ul>
        {!links.length && <p className="admin-empty" role="status">{zh ? "还没有分享链接" : "No links yet"}</p>}
      </section>
      {creating && (
        <NewLink links={links} now={now} displayTime={displayTime} onClose={() => setCreating(false)}
          onCreate={link => {
            revision.current++;
            setLinks(rows => [link, ...rows]);
            setNow(link.createdAt);
          }} />
      )}
      <dialog ref={dialog} className="admin-dialog" aria-labelledby="confirm-heading" data-lenis-prevent
        onCancel={event => { if (busy) event.preventDefault(); }}
        onClose={() => { setConfirmation(null); setFailed(false); }}>
        <h2 id="confirm-heading">{deleting ? (zh ? "删除这条记录？" : "Delete this record?")
          : (zh ? "撤销分享链接？" : "Revoke this link?")}</h2>
        {confirmation && <p className="admin-recipient">{confirmation.link.note || displayTime.format(confirmation.link.createdAt)}</p>}
        <p className="admin-note">{deleting
          ? (zh ? "记录将永久删除，对应链接也会失效。此操作无法撤销。" : "This permanently removes the record and ends access through this link.")
          : (zh ? "撤销后记录会保留，已打开链接的访客也将失去访问权限。" : "This ends access for all visitors and keeps the record in your list.")}</p>
        {confirmation && error}
        <div className="admin-dialog-actions">
          <button type="button" disabled={busy} onClick={() => dialog.current?.close()}>{zh ? "取消" : "Cancel"}</button>
          <button type="button" className="admin-submit" disabled={busy} onClick={applyAction}>
            {deleting ? (zh ? "确认删除" : "Delete") : (zh ? "确认撤销" : "Revoke link")}
          </button>
        </div>
      </dialog>
    </main>
  );
}
