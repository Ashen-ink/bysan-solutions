"use client";

import Image from "next/image";
import { useLayoutEffect, useRef, type RefObject } from "react";
import { flushSync } from "react-dom";
import Lenis from "lenis";
import { useLenis } from "lenis/react";
import { gsap } from "@/lib/gsap";
import { methodChapters } from "@/lib/home-method";
import type { ReaderMenuState } from "./home-navigation";
import "./method-reader.css";

type ReaderProps = {
  initial: number;
  cards: RefObject<HTMLDivElement | null>;
  onClose: () => void;
  onMenu: (state: ReaderMenuState) => void;
};

export default function MethodReader({ initial, cards, onClose, onMenu }: ReaderProps) {
  const stage = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const lenis = useLenis();

  useLayoutEffect(() => {
    if (!lenis || lenis.isStopped) return;
    lenis.stop();
    return () => lenis.start();
  }, [lenis]);

  useLayoutEffect(() => {
    const viewport = stage.current!;
    const root = viewport.closest("dialog")!;
    const sheet = panel.current!;
    const field = cards.current!;
    const cardNodes = Array.from(field.querySelectorAll<HTMLElement>(".method-page"));
    const sections = Array.from(viewport.querySelectorAll<HTMLElement>("article"));
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    root.close();
    root.showModal();
    root.querySelector("nav")!.getBoundingClientRect();
    viewport.focus({ preventScroll: true });

    let shown = initial;
    let closing = false;
    const scroll = new Lenis({
      wrapper: viewport, content: viewport.firstElementChild as HTMLElement, autoRaf: true,
      lerp: .18, wheelMultiplier: 1.1, smoothWheel: !reduced, virtualScroll: () => !closing,
    });
    const duration = reduced ? 0 : .68;
    const timeline = gsap.timeline();
    const position = (i: number) => sections[i].offsetTop;

    function select(i: number) {
      if (!closing) scroll.scrollTo(position(i), { immediate: reduced });
    }

    function update() {
      if (closing) return;
      const top = viewport.scrollTop;
      const middle = top + viewport.clientHeight / 2;
      const active = sections.reduce((last, section, i) => section.offsetTop <= middle ? i : last, 0);
      if (active !== shown) {
        shown = active;
        onMenu({ index: shown, closing, select, close });
      }
    }

    function close() {
      if (closing) return;
      scroll.scrollTo(viewport.scrollTop, { immediate: true, force: true });
      update();
      closing = true;
      onMenu({ index: shown, closing, select, close });
      timeline.kill();
      const card = cardNodes[shown];
      exit = gsap.timeline({ onComplete: () => {
        flushSync(onClose);
        card.querySelector("button")?.focus({ preventScroll: true });
      } });
      exit.to(sheet, { yPercent: 100, duration, ease: "power3.inOut" }, 0);
    }

    function key(event: KeyboardEvent) {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (!step || event.repeat) return;
      event.preventDefault();
      const target = shown + step;
      if (target >= 0 && target < sections.length) select(target);
    }

    let exit: gsap.core.Timeline | undefined;
    scroll.scrollTo(position(initial), { immediate: true, force: true });
    update();
    timeline.fromTo(sheet, { yPercent: reduced ? 0 : 100 }, { yPercent: 0, duration, ease: "power3.inOut" });
    onMenu({ index: shown, closing, select, close });
    viewport.addEventListener("scroll", update, { passive: true });
    root.addEventListener("keydown", key);
    return () => {
      exit?.revert();
      timeline.revert();
      scroll.destroy();
      viewport.removeEventListener("scroll", update);
      root.removeEventListener("keydown", key);
      document.documentElement.style.overflow = overflow;
      if (root.matches(":modal")) root.close();
      if (root.isConnected && !root.open) root.show();
    };
  }, [initial, cards, onClose, onMenu]);

  return (
    <div className="reader-panel" ref={panel}>
      <div ref={stage} className="reader-stage" tabIndex={-1} aria-label="工作阶段详情">
        <div className="reader-sequence">
          {methodChapters.map(chapter => (
            <article key={chapter.key} className="reader-sheet" data-chapter={chapter.key} aria-label={chapter.title}>
              <header className="reader-copy">
                <h3 className="reader-lead">{chapter.abstract}</h3>
                <div className="reader-body">
                  {chapter.note.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
                </div>
              </header>
              {chapter.quote && <blockquote className="reader-quote">{chapter.quote}</blockquote>}
              {chapter.figures.map(({ file, caption }) => (
                <figure className="reader-figure" key={file}>
                  <div className="reader-frame">
                    <Image src={`/images/method/${file}.webp`} alt={caption} fill unoptimized sizes="64vw" />
                  </div>
                  <figcaption>{caption}</figcaption>
                </figure>
              ))}
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
