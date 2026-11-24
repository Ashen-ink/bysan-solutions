"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

export default function Cursor() {
  const el = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = el.current!;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const xTo = gsap.quickTo(node, "x", { duration: 0.5, ease: "power3" });
    const yTo = gsap.quickTo(node, "y", { duration: 0.5, ease: "power3" });
    let px = -1;
    let py = -1;
    let current: Element | null = null;

    const check = () => {
      if (px < 0) return;
      const hit = document.elementFromPoint(px, py)?.closest("[data-cursor]") ?? null;
      if (hit === current) return;
      current = hit;
      if (hit) label.current!.textContent = hit.getAttribute("data-cursor");
      node.dataset.on = String(!!hit);
    };
    const move = (e: PointerEvent) => {
      if (px < 0) gsap.set(node, { x: e.clientX, y: e.clientY });
      px = e.clientX;
      py = e.clientY;
      xTo(px);
      yTo(py);
      check();
    };
    const out = () => {
      px = -1;
      current = null;
      node.dataset.on = "false";
    };

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", check, { passive: true });
    document.documentElement.addEventListener("pointerleave", out);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", check);
      document.documentElement.removeEventListener("pointerleave", out);
    };
  }, []);

  return (
    <div ref={el} aria-hidden className="v3-cursor t-small" data-on="false">
      <span>
        [ <span ref={label} /> ]
      </span>
    </div>
  );
}
