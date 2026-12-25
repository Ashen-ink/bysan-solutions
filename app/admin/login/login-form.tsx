"use client";

import { ArrowRightIcon, EyeClosedIcon, EyeOpenIcon } from "@radix-ui/react-icons";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useSiteLanguage } from "@/components/site-language";
import PageMetadata from "@/components/page-metadata";
import { AdminHeader, Ridge } from "../chrome";

export default function LoginForm({ configured }: { configured: boolean }) {
  const zh = useSiteLanguage().language === "zh";
  const input = useRef<HTMLInputElement>(null);
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<"invalid" | "connection" | "setup" | null>(null);
  const [wait, setWait] = useState(0);

  useEffect(() => {
    if (!wait) return;
    const timer = window.setTimeout(() => setWait(wait - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [wait]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || wait || !configured) return;
    setFailure(null);
    setBusy(true);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: input.current?.value }),
      });
      if (response.ok) {
        if (input.current) input.current.value = "";
        window.location.replace("/admin");
        return;
      }
      if (response.status === 429) setWait(Number(response.headers.get("retry-after")) || 60);
      else if (response.status === 401) {
        setFailure("invalid");
        input.current?.select();
      } else setFailure(response.status === 503 ? "setup" : "connection");
    } catch {
      setFailure("connection");
    }
    setBusy(false);
  }

  const message = !configured || failure === "setup"
    ? (zh ? "管理员口令尚未配置。" : "The admin password has not been set.")
    : wait ? (zh ? `尝试次数过多，请在 ${wait} 秒后重试。` : `Too many attempts. Try again in ${wait}s.`)
    : failure === "invalid" ? (zh ? "口令不正确，请重新输入。" : "Incorrect password. Please try again.")
    : failure ? (zh ? "登录失败，请稍后重试。" : "Sign-in failed. Please try again.") : "";

  return (
    <main className="admin-page admin-gate">
      <PageMetadata zh={{ title: "管理员登录 · 彼山", description: "彼山作品集管理" }}
        en={{ title: "Admin sign in · Bysan Solutions", description: "Portfolio access" }} />
      <AdminHeader />
      <div className="admin-gate-content">
        <h1>{zh ? "管理员登录" : "Admin sign in"}</h1>
        <form onSubmit={submit} className="admin-login-form" method="post" action="/api/admin/login">
          <label htmlFor="password">{zh ? "管理员口令" : "Password"}</label>
          <div className="admin-field">
            <input id="password" name="password" ref={input} type={visible ? "text" : "password"}
              autoComplete="current-password" autoCapitalize="none" spellCheck={false} required maxLength={256}
              aria-invalid={failure === "invalid"} aria-describedby="login-error"
              onChange={() => setFailure(null)}
              placeholder={zh ? "输入口令" : "Enter password"} />
            <button type="button" onClick={() => setVisible(!visible)}
              aria-label={visible ? (zh ? "隐藏口令" : "Hide password") : (zh ? "显示口令" : "Show password")}>
              {visible ? <EyeClosedIcon aria-hidden /> : <EyeOpenIcon aria-hidden />}
            </button>
          </div>
          <p className="admin-message" id="login-error" aria-live="polite">{message}</p>
          <button className="admin-submit" type="submit" disabled={!configured || !!wait || busy}>
            {busy ? (zh ? "正在登录…" : "Signing in…") : (zh ? "登录" : "Sign in")}
            <ArrowRightIcon aria-hidden />
          </button>
        </form>
      </div>
      <Ridge />
    </main>
  );
}
