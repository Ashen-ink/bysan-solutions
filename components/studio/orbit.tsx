"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import collection from "@/lib/data/orbit.json";
import "./orbit.css";

const step = 360 / collection.length;

export default function Orbit() {
  const stage = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const field = stage.current!;
    const ring = field.querySelector<HTMLElement>(".orbit-ring")!;
    const cards = Array.from(field.querySelectorAll<HTMLElement>(".orbit-plate"));
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let frame = 0;
    let time = 0;
    let angle = 0;
    let target = 0;
    let pitch = 19;
    let tilt = 19;
    let velocity = 0;
    let drag: { origin: number; x: number; t: number } | null = null;
    let hovered = -1;
    let selected = -1;
    let lastInput = 0;
    let scroll = 0;

    function schedule() {
      if (visible && !frame) frame = requestAnimationFrame(render);
    }
    function render(now: number) {
      frame = 0;
      if (!visible) return;
      const dt = Math.min(50, now - time);
      time = now;
      if (!reduced.matches && !drag && selected === -1) {
        if (hovered < 0 && now - lastInput > 750) target -= dt * .004;
        target += velocity * dt;
        velocity *= Math.exp(-dt / 235);
      }
      const ease = reduced.matches ? 1 : 1 - Math.exp(-dt / (drag ? 55 : 225));
      angle += (target - angle) * ease;
      const aim = selected >= 0 || reduced.matches ? 19 : tilt;
      pitch += (aim - pitch) * ease;
      ring.style.transform = `rotateX(${-pitch}deg) rotateY(${angle}deg)`;
      const idle = selected < 0 && hovered < 0 && !drag;
      if (!reduced.matches && (idle || Math.abs(target - angle) > .001 || Math.abs(aim - pitch) > .001)) schedule();
    }
    function announce(index: number) {
      const caption = label.current!;
      const item = collection[index];
      caption.textContent = item ? `${item.name}　${item.city}` : "";
      if (item && !reduced.matches) caption.animate([{ opacity: 0, translate: "0 7px" }, { opacity: 1, translate: "0 0" }], 340);
    }
    function hover(index: number) {
      if (hovered === index) return;
      cards[hovered]?.removeAttribute("data-hover");
      hovered = index;
      cards[index]?.setAttribute("data-hover", "");
      if (selected < 0) announce(index);
      schedule();
    }
    function select(index: number) {
      hover(-1);
      if (selected >= 0) cards[selected].setAttribute("aria-pressed", "false");
      selected = index;
      velocity = 0;
      if (index >= 0) {
        ring.style.removeProperty("--spread");
        cards[index].setAttribute("aria-pressed", "true");
        const goal = -index * step;
        target = goal + Math.round((angle - goal) / 360) * 360;
      }
      field.toggleAttribute("data-selected", index >= 0);
      announce(index);
      schedule();
    }
    function turn(degrees: number) {
      if (selected >= 0) select(-1);
      hover(-1);
      target += degrees;
      lastInput = performance.now();
      schedule();
    }
    function locate(event: PointerEvent) {
      const hit = (event.target as Element).closest(".orbit-plate");
      return hit ? cards.indexOf(hit as HTMLElement) : -1;
    }
    function down(event: PointerEvent) {
      if (event.button !== 0 || !event.isPrimary) return;
      drag = { origin: event.clientX, x: event.clientX, t: event.timeStamp };
      velocity = 0;
      target = angle;
      field.setPointerCapture(event.pointerId);
    }
    function move(event: PointerEvent) {
      if (drag) {
        if (!field.hasAttribute("data-drag") && Math.abs(event.clientX - drag.origin) < 5) return;
        field.setAttribute("data-drag", "");
        const delta = (event.clientX - drag.x) * 150 / field.clientWidth;
        turn(delta);
        velocity = Math.max(-.25, Math.min(.25, delta / Math.max(8, event.timeStamp - drag.t)));
        drag.x = event.clientX;
        drag.t = event.timeStamp;
        return;
      }
      const rect = field.getBoundingClientRect();
      tilt = reduced.matches ? 19 : 19 + ((event.clientY - rect.top) / rect.height - .5) * 12;
      const next = locate(event);
      if (selected < 0) hover(next);
      schedule();
    }
    function release(event: PointerEvent) {
      if (!drag) return;
      if (event.type === "pointerup" && !field.hasAttribute("data-drag")) {
        const card = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>(".orbit-plate");
        const index = card ? cards.indexOf(card) : -1;
        select(index === selected ? -1 : index);
      }
      if (event.timeStamp - drag.t > 80) velocity = 0;
      field.removeAttribute("data-drag");
      lastInput = performance.now();
      drag = null;
      schedule();
    }
    function leave() {
      hover(-1);
      tilt = 19;
      schedule();
    }
    function wheel(event: WheelEvent) {
      if (event.ctrlKey || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      velocity = 0;
      turn(-event.deltaX * .12);
    }
    function key(event: KeyboardEvent) {
      const index = cards.indexOf(event.target as HTMLElement);
      if (index < 0) return;
      if (event.key === "Escape") select(-1);
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        select(index === selected ? -1 : index);
      }
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        const next = (index + (event.key === "ArrowRight" ? 1 : -1) + cards.length) % cards.length;
        cards[next].focus({ preventScroll: true });
        select(next);
      }
    }
    function drift() {
      const y = window.scrollY;
      if (visible && !drag && selected < 0 && !reduced.matches) {
        hover(-1);
        const progress = Math.min(1, Math.max(0, (1 - field.getBoundingClientRect().top / innerHeight) / .78));
        if (progress < 1) ring.style.setProperty("--spread", String(1 - .74 * (1 - progress) ** 2));
        else ring.style.removeProperty("--spread");
        target -= (y - scroll) * .044;
        schedule();
      }
      scroll = y;
    }
    function updateMotion() {
      velocity = 0;
      if (reduced.matches) ring.style.removeProperty("--spread");
      schedule();
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) return;
      scroll = window.scrollY;
      drift();
      schedule();
    });
    observer.observe(field);
    const controller = new AbortController();
    const { signal } = controller;
    field.addEventListener("pointerdown", down, { signal });
    field.addEventListener("pointermove", move, { signal });
    field.addEventListener("pointerup", release, { signal });
    field.addEventListener("pointercancel", release, { signal });
    field.addEventListener("pointerleave", leave, { signal });
    field.addEventListener("wheel", wheel, { passive: false, signal });
    field.addEventListener("keydown", key, { signal });
    window.addEventListener("scroll", drift, { passive: true, signal });
    reduced.addEventListener("change", updateMotion, { signal });
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      controller.abort();
    };
  }, []);

  return (
    <section className="orbit" aria-labelledby="orbit-title">
      <div className="orbit-stage" ref={stage} data-lenis-prevent-horizontal="">
        <div className="orbit-ring">
          {collection.map(({ slug, name }, index) => (
            <button type="button" className="orbit-plate" aria-label={name} aria-pressed="false" key={slug}
              style={{ transform: `rotateY(${index * step}deg) translateZ(calc(var(--radius) * var(--spread, 1)))` }}>
              <span className="orbit-print">
                {["front", "back"].map(side => (
                  <Image key={side} src={`/images/orbit/${slug}.webp`} width={580} height={800} alt="" unoptimized draggable={false} />
                ))}
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className="edition-caption studio-grid">
        <h2 id="orbit-title">项目</h2>
        <span ref={label} />
      </div>
    </section>
  );
}
