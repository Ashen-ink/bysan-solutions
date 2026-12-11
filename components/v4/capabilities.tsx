"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { capabilities } from "@/lib/v4/content";
import { gsap, useGSAP } from "@/lib/v4/gsap";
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
  const [current, setCurrent] = useState(0);
  const [room, setRoom] = useState({ previous: false, next: false });
  const heading = useRef(0);

  useGSAP(() => {
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(".v4-home-capabilities-statement", {
        autoAlpha: 0,
        y: 28,
        duration: 1.4,
        ease: "expo.out",
        scrollTrigger: { trigger: ".v4-home-capabilities-statement", start: "top 82%" },
      });
      gsap.from(".v4-home-capabilities-clients > li", {
        autoAlpha: 0,
        y: 16,
        duration: 1.2,
        ease: "expo.out",
        stagger: .08,
        scrollTrigger: { trigger: ".v4-home-capabilities-clients", start: "top 90%" },
      });
      gsap.utils.toArray<HTMLElement>(".v4-home-discipline").forEach((item, index) => {
        gsap.timeline({
          delay: index * .12,
          scrollTrigger: { trigger: ".v4-home-disciplines", start: "top 85%" },
        })
          .from(item.querySelector(".v4-home-discipline-name > span"), { yPercent: 105, duration: 1.1, ease: "expo.out" })
          .from(item.querySelector(".v4-home-discipline-summary"), { autoAlpha: 0, y: 14, duration: 1.2, ease: "expo.out" }, .15);
      });
    });
  }, { scope: root });

  useEffect(() => {
    const list = reel.current;
    if (!list) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      setCurrent(nearest(list, list.scrollLeft));
      const limit = list.scrollWidth - list.clientWidth;
      const previous = list.scrollLeft > 2;
      const next = list.scrollLeft < limit - 2;
      setRoom((room) => (room.previous === previous && room.next === next ? room : { previous, next }));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    list.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      list.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);


  const step = (direction: 1 | -1) => {
    const list = reel.current;
    if (!list) return;
    const positions = stops(list);
    const from = gsap.isTweening(list) ? heading.current : list.scrollLeft;
    const target = direction > 0
      ? positions.find((stop) => stop > from + 2)
      : positions.findLast((stop) => stop < from - 2);
    slide(target ?? (direction > 0 ? list.scrollWidth : 0), .9, "power3.out");
  };

  const slide = (target: number, duration = 1.2, ease = "power3.inOut") => {
    const list = reel.current;
    if (!list) return;
    const position = Math.min(Math.max(target, 0), list.scrollWidth - list.clientWidth);
    heading.current = position;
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
        gsap.ticker.add(smooth, false, true);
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
    <section ref={root} className="v4-home-capabilities">
      <h2 id="v4-home-capabilities-heading" className="v4-home-capabilities-statement">
        {capabilities.processIntro}
      </h2>
      <ol className="v4-home-process" role="list" aria-labelledby="v4-home-capabilities-heading">
        {capabilities.process.map(({ name, tasks, handoff }, index) => (
          <li key={name} className="v4-home-process-stage">
            <span className="v4-home-process-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
            <h3>{name}</h3>
            <ul className="v4-home-process-tasks" role="list">
              {tasks.map((task) => <li key={task}>{task}</li>)}
            </ul>
            {handoff && <p className="v4-home-process-handoff">{handoff}</p>}
          </li>
        ))}
      </ol>
      <ul className="v4-home-capabilities-clients">
        <li>
          <span>{capabilities.client}</span>
          <span>{capabilities.period}</span>
        </li>
      </ul>
      <div className="v4-home-capability-stage">
        <ul ref={reel} className="v4-home-capability-reel">
          {projects.map(({ name, period, image, width, height }, index) => (
            <li key={name} data-current={index === current} style={{ "--ratio": width / height } as CSSProperties}>
              <button type="button" aria-label={name} aria-current={index === current} onClick={() => slide(stops(reel.current!)[index])}>
                <Image src={image} alt="" fill draggable={false} sizes="(min-width: 768px) 40vw, 90vw" />
                <span className="v4-home-capability-shade" />
                <span className="v4-home-capability-strip">
                  <span>{name}</span>
                  <span>{period}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="v4-home-capability-arrow"
          data-side="previous"
          data-on={room.previous}
          aria-label={capabilities.controls.previous}
          tabIndex={room.previous ? 0 : -1}
          onClick={() => step(-1)}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" /></svg>
        </button>
        <button
          type="button"
          className="v4-home-capability-arrow"
          data-side="next"
          data-on={room.next}
          aria-label={capabilities.controls.next}
          tabIndex={room.next ? 0 : -1}
          onClick={() => step(1)}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5" /></svg>
        </button>
      </div>
      <ul className="v4-home-disciplines">
        {capabilities.disciplines.map(({ name, summary }) => (
          <li key={name} className="v4-home-discipline">
            <h3 className="v4-home-discipline-name"><span>{name}</span></h3>
            <p className="v4-home-discipline-summary">{summary}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
