"use client";

import { useEffect, useRef } from "react";

const RUN = "Let's Talk.  Let's Talk.  Let's Talk.  ";

export default function Marquee() {
  const el = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const targets = ["contact"]
      .map((id) => document.getElementById(id))
      .filter((t): t is HTMLElement => !!t);
    if (!targets.length || !el.current) return;
    const seen = new Map<Element, boolean>();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => seen.set(e.target, e.isIntersecting));
      if (el.current) el.current.dataset.hide = String([...seen.values()].some(Boolean));
    });
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, []);

  return (
    <a ref={el} href="#contact" className="v3-marquee t-small" aria-label="Let's Talk" data-hide="false">
      <span className="mq-window" aria-hidden>
        <span className="mq-track">
          <span>{RUN}</span>
          <span>{RUN}</span>
        </span>
      </span>
      <span className="mq-arrow" aria-hidden>
        ↗
      </span>
    </a>
  );
}
