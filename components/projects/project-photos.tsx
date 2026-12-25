"use client";

import { ArrowLeftIcon, ArrowRightIcon, Cross2Icon } from "@radix-ui/react-icons";
import Image from "next/image";
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { useSiteLanguage } from "@/components/site-language";
import type { ProjectPhoto } from "@/lib/project-story";

export function ProjectComparison({ before, after }: { before: ProjectPhoto; after: ProjectPhoto }) {
  const [split, setSplit] = useState(50);
  const zh = useSiteLanguage().language === "zh";
  const left = before.alt || (zh ? "改造前" : "Before");
  const right = after.alt || (zh ? "改造后" : "After");
  return (
    <figure className="case-comparison" style={{ aspectRatio: after.width / after.height }}>
      <Image src={after.src} alt={right} fill unoptimized />
      <Image src={before.src} alt={left} fill unoptimized style={{ clipPath: 'inset(0 ' + (100 - split) + '% 0 0)' }} />
      <span aria-hidden>{left}</span>
      <span aria-hidden>{right}</span>
      <div className="case-divider" style={{ left: split + "%" }} aria-hidden>
        <span>↔</span>
      </div>
      <input
        type="range" min="0" max="100" value={split} aria-label={zh ? left + "与" + right + "对照" : `Compare ${left} and ${right}`}
        aria-valuetext={left + " " + split + "%"}
        onChange={event => setSplit(event.target.valueAsNumber)}
      />
    </figure>
  );
}

type Slide = { src: string; caption: string; index: number; count: number };

// The server-rendered links double as a reading-order index. Opening a photo
// needs no second copy of the full image list in the client payload.
export function ProjectPhotos({ children }: { children: ReactNode }) {
  const zh = useSiteLanguage().language === "zh";
  const dialog = useRef<HTMLDialogElement>(null);
  const frames = useRef<HTMLAnchorElement[]>([]);
  const [current, setCurrent] = useState<Slide | null>(null);
  const [zoom, setZoom] = useState(false);
  const viewport = useRef<HTMLDivElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const element = dialog.current;
    return () => { element?.close(); };
  }, []);

  function show(index: number) {
    const all = frames.current;
    const position = (index + all.length) % all.length;
    const anchor = all[position];
    setZoom(false);
    viewport.current?.scrollTo(0, 0);
    setCurrent({ src: anchor.getAttribute("href")!, index: position, count: all.length, caption: anchor.dataset.photo ?? "" });
  }

  function open(event: MouseEvent<HTMLDivElement>) {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.button !== 0) return;
    const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[data-photo]") : null;
    if (!link) return;
    event.preventDefault();
    frames.current = Array.from(event.currentTarget.querySelectorAll<HTMLAnchorElement>("a[data-photo]"));
    show(frames.current.indexOf(link));
    dialog.current?.showModal();
  }

  function toggleZoom(event: MouseEvent<HTMLButtonElement>) {
    const view = viewport.current!;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.detail ? (event.clientX - rect.left) / rect.width : .5;
    const y = event.detail ? (event.clientY - rect.top) / rect.height : .5;
    setZoom(!zoom);
    requestAnimationFrame(() => {
      view.scrollTo(view.scrollWidth * x - view.clientWidth / 2, view.scrollHeight * y - view.clientHeight / 2);
    });
  }

  return (
    <>
      <div className="case-story" onClick={open}>{children}</div>
      <dialog
        ref={dialog} className="case-viewer" aria-label={zh ? "项目图片" : "Project images"} data-lenis-prevent
        onClose={() => { setCurrent(null); frames.current = []; }}
        onKeyDown={event => {
          if (!current || !["ArrowRight", "ArrowLeft"].includes(event.key)) return;
          event.preventDefault();
          show(current.index + (event.key === "ArrowRight" ? 1 : -1));
        }}
      >
        <button className="case-close" type="button" onClick={() => dialog.current?.close()} aria-label={zh ? "关闭大图" : "Close image"}>
          <Cross2Icon aria-hidden />
        </button>
        {current && <>
          <div className="case-view" data-zoom={zoom} ref={viewport}
            onTouchStart={event => {
              const finger = event.touches[0];
              swipe.current = !zoom && current.count > 1 && event.touches.length === 1
                ? { x: finger.clientX, y: finger.clientY } : null;
            }}
            onTouchCancel={() => { swipe.current = null; }}
            onTouchEnd={event => {
              const start = swipe.current;
              swipe.current = null;
              if (!start || zoom || event.touches.length) return;
              const dx = event.changedTouches[0].clientX - start.x;
              const dy = event.changedTouches[0].clientY - start.y;
              if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
              event.preventDefault();
              show(current.index + (dx < 0 ? 1 : -1));
            }}
          >
            <button type="button" aria-label={zoom ? (zh ? "缩回图片" : "Zoom out") : (zh ? "放大图片" : "Zoom in")} onClick={toggleZoom}>
              <Image
                key={current.src} src={current.src} alt={current.caption}
                fill unoptimized loading="eager" draggable={false}
              />
            </button>
          </div>
          <div className="case-viewer-bar">
            <span>{current.caption}</span>
            {current.count > 1 && <>
              <button type="button" aria-label={zh ? "上一张" : "Previous image"} onClick={() => show(current.index - 1)}>
                <ArrowLeftIcon aria-hidden />
              </button>
              <output>{current.index + 1} / {current.count}</output>
              <button type="button" aria-label={zh ? "下一张" : "Next image"} onClick={() => show(current.index + 1)}>
                <ArrowRightIcon aria-hidden />
              </button>
            </>}
          </div>
        </>}
      </dialog>
    </>
  );
}
