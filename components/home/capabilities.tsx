"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { capabilities } from "@/lib/content";
import { gsap, useGSAP } from "@/lib/gsap";
import { createRipple } from "./ripple";
import "./capabilities.css";

const { projects } = capabilities;

const stops = (list: HTMLElement) => {
  const limit = list.scrollWidth - list.clientWidth;
  const items = Array.from(list.children) as HTMLElement[];
  return items.map((item) => Math.min(item.offsetLeft - items[0].offsetLeft, limit));
};

const nearest = (list: HTMLElement, position: number) => {
  const distances = stops(list).map((stop) => Math.abs(stop - position));
  return distances.indexOf(Math.min(...distances));
};

export default function Capabilities() {
  const root = useRef<HTMLElement>(null);
  const reel = useRef<HTMLUListElement>(null);
  const surface = useRef<HTMLCanvasElement>(null);
  const ripple = useRef<Awaited<ReturnType<typeof createRipple>>>(null);
  const [current, setCurrent] = useState(0);

  useGSAP(() => {
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(".home-capabilities-statement", {
        autoAlpha: 0,
        y: 28,
        duration: 1.4,
        ease: "expo.out",
        scrollTrigger: { trigger: ".home-capabilities-statement", start: "top 82%" },
      });
      gsap.from(".home-capabilities-clients > li", {
        autoAlpha: 0,
        y: 16,
        duration: 1.2,
        ease: "expo.out",
        stagger: .08,
        scrollTrigger: { trigger: ".home-capabilities-clients", start: "top 90%" },
      });
    });
  }, { scope: root });

  useEffect(() => {
    const canvas = surface.current;
    const list = reel.current;
    if (!canvas || !list || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let cancelled = false;
    const buttons = Array.from(list.querySelectorAll("button"));
    createRipple(canvas, buttons, projects.map(({ image }) => image)).then((instance) => {
      if (cancelled) instance?.destroy();
      else ripple.current = instance;
    });
    return () => {
      cancelled = true;
      ripple.current?.destroy();
      ripple.current = null;
    };
  }, []);

  useEffect(() => {
    ripple.current?.setCurrent(current);
  }, [current]);

  useEffect(() => {
    const list = reel.current;
    if (!list) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      setCurrent(nearest(list, list.scrollLeft));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    list.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      list.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);


  const slide = (target: number, duration = 1.2, ease = "power3.inOut") => {
    const list = reel.current;
    if (!list) return;
    const position = Math.min(Math.max(target, 0), list.scrollWidth - list.clientWidth);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      list.scrollLeft = position;
      return;
    }
    gsap.to(list, { scrollLeft: position, duration, ease, overwrite: true });
  };

  useEffect(() => {
    const list = reel.current;
    if (!list) return;
    let drag: { x: number; left: number; time: number; velocity: number; moved: boolean } | null = null;

    const onDown = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      gsap.killTweensOf(list);
      stopSmooth();
      drag = { x: event.clientX, left: list.scrollLeft, time: event.timeStamp, velocity: 0, moved: false };
    };

    const onMove = (event: PointerEvent) => {
      if (!drag) return;
      const offset = event.clientX - drag.x;
      if (!drag.moved && Math.abs(offset) < 6) return;
      if (!drag.moved) {
        drag.moved = true;
        list.dataset.dragging = "true";
        list.setPointerCapture(event.pointerId);
      }
      const previous = list.scrollLeft;
      list.scrollLeft = drag.left - offset;
      const elapsed = Math.max(event.timeStamp - drag.time, 1);
      drag.velocity = (list.scrollLeft - previous) / elapsed;
      drag.time = event.timeStamp;
    };

    const onUp = (event: PointerEvent) => {
      if (!drag) return;
      const { moved, velocity } = drag;
      drag = null;
      if (!moved) return;
      if (list.hasPointerCapture(event.pointerId)) list.releasePointerCapture(event.pointerId);
      delete list.dataset.dragging;
      slide(list.scrollLeft + velocity * 260, .9, "power3.out");
      const swallow = (click: MouseEvent) => {
        click.stopPropagation();
        click.preventDefault();
      };
      list.addEventListener("click", swallow, { capture: true, once: true });
      setTimeout(() => list.removeEventListener("click", swallow, { capture: true }), 0);
    };

    let axis: "x" | "y" | null = null;
    let quiet = 0;

    const settle = () => {
      axis = null;
    };

    let position = 0;
    let target = 0;
    let smoothing = false;

    const stopSmooth = () => {
      if (!smoothing) return;
      smoothing = false;
      gsap.ticker.remove(smooth);
    };

    const smooth = (_time: number, delta: number) => {
      if (gsap.isTweening(list)) return stopSmooth();
      position += (target - position) * (1 - Math.pow(.9, delta / (1000 / 60)));
      if (Math.abs(target - position) < .5) {
        position = target;
        stopSmooth();
      }
      list.scrollLeft = position;
    };

    const onWheel = (event: WheelEvent & { lenisStopPropagation?: boolean }) => {
      if (event.ctrlKey) return;
      axis ??= Math.abs(event.deltaX) > Math.abs(event.deltaY) ? "x" : "y";
      clearTimeout(quiet);
      quiet = window.setTimeout(settle, 140);
      event.preventDefault();
      if (axis === "y") return;
      event.lenisStopPropagation = true;
      gsap.killTweensOf(list);
      if (!smoothing) {
        position = target = list.scrollLeft;
        smoothing = true;
        gsap.ticker.add(smooth);
      }
      const limit = list.scrollWidth - list.clientWidth;
      target = Math.min(Math.max(target + event.deltaX * (event.deltaMode === 1 ? 16 : 1), 0), limit);
    };

    list.addEventListener("wheel", onWheel, { passive: false });
    list.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      list.removeEventListener("wheel", onWheel);
      stopSmooth();
      clearTimeout(quiet);
      list.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, []);

  return (
    <section ref={root} className="home-capabilities">
      <p className="home-capabilities-statement">
        {capabilities.statement.join("")}
      </p>
      <ul className="home-capabilities-clients">
        <li>
          <span>{capabilities.client}</span>
          <span>{capabilities.period}</span>
        </li>
      </ul>
      <div className="home-capability-stage">
        <ul ref={reel} className="home-capability-reel">
          {projects.map(({ name, period, image }, index) => (
            <li key={name} data-current={index === current}>
              <button type="button" aria-label={name} aria-current={index === current} onClick={() => slide(stops(reel.current!)[index])}>
                <Image src={image} alt="" fill draggable={false} sizes="(min-width: 768px) 49vw, 82vw" />
                <span className="home-capability-shade" />
                <span className="home-capability-strip">
                  <span>{name}</span>
                  <span>{period}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <canvas ref={surface} className="home-capability-ripple" />
      </div>
    </section>
  );
}
