"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type Lenis from "lenis";
import { useLenis } from "lenis/react";
import { gsap, useGSAP } from "@/lib/gsap";
import { hero } from "@/lib/content";

const GAP = "4vh";
const PEAK = `calc(50dvh - min(28vw, 240px) * 0.2714 - ${GAP})`;
const SHAPE = [
  { ratio: 1 / 3, depth: 1 },
  { ratio: 2 / 3, depth: 0.6 },
  { ratio: 1, depth: 0.25 },
  { ratio: 2 / 3, depth: 0.6 },
  { ratio: 1 / 3, depth: 1 },
];
const PEAK_INDEX = 2;
const peak = hero.mountain[PEAK_INDEX];

if (typeof window !== "undefined" && "scrollRestoration" in history) {
  history.scrollRestoration = "manual";
}

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const skip = useRef<() => void>(() => {});
  const introDone = useRef(false);
  const lenis = useLenis();
  const lenisRef = useRef<Lenis | undefined>(undefined);

  useEffect(() => {
    lenisRef.current = lenis;
    if (lenis && !introDone.current) {
      lenis.scrollTo(0, { immediate: true, force: true });
      lenis.stop();
    }
  }, [lenis]);

  useGSAP(
    (_, contextSafe) => {
      const el = root.current!;
      const q = gsap.utils.selector(el);
      const items = q("[data-item]") as HTMLElement[];
      const inners = items.map((it) => it.firstElementChild as HTMLElement);
      const peakSlot = items[PEAK_INDEX];
      const others = items.filter((_, i) => i !== PEAK_INDEX);
      const otherInners = others.map((it) => it.firstElementChild as HTMLElement);
      const logo = q("[data-logo]")[0] as HTMLElement;
      const intro = q("[data-intro]")[0] as HTMLElement;
      const ready = () => document.documentElement.classList.add("is-ready");
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        introDone.current = true;
        intro.style.display = "none";
        lenisRef.current?.start();
        ready();
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        window.scrollTo(0, 0);

        const band = q("[data-band]")[0] as HTMLElement;
        const frames = q("[data-frame]") as HTMLElement[];
        const imgs = frames.map((f) => f.querySelector("img") as HTMLImageElement);
        const flyer = q("[data-flyer]")[0] as HTMLElement;
        const flyerInner = flyer.firstElementChild as HTMLElement;
        const horizon = q("[data-horizon]")[0];
        const loader = q("[data-loader]")[0];
        const loaderNum = q("[data-loader-num]")[0];
        const chrome = q("[data-intro-chrome]");
        const capCn = q("[data-cap-cn]")[0];

        let killed = false;
        let done = false;
        const anims: gsap.core.Animation[] = [];
        const cleanups: (() => void)[] = [];

        gsap.set([...items, logo], { autoAlpha: 0 });
        gsap.set([...frames, flyer, ...chrome], { autoAlpha: 0 });
        gsap.set(horizon, { scaleX: 0 });

        const movers = items.map((it, i) => ({
          y: gsap.quickTo(it, "y", { duration: 1.2, ease: "power3.out" }),
          depth: SHAPE[i].depth,
        }));
        const startParallax = () => {
          const onMove = (e: PointerEvent) => {
            if (window.scrollY > 2) return;
            const ny = e.clientY / window.innerHeight - 0.5;
            movers.forEach((m) => m.y(Math.max(0, ny) * 24 * m.depth));
          };
          window.addEventListener("pointermove", onMove);
          cleanups.push(() => window.removeEventListener("pointermove", onMove));
        };

        const finish = contextSafe!(() => {
          if (done) return;
          done = true;
          introDone.current = true;
          anims.forEach((a) => a.kill());
          gsap.set([...items, logo], { autoAlpha: 1 });
          gsap.set(items, { clearProps: "clipPath" });
          gsap.set(inners, { clearProps: "transform" });
          gsap.to(intro, {
            autoAlpha: 0,
            duration: 0.4,
            onComplete: () => {
              intro.style.display = "none";
            },
          });
          ready();
          lenisRef.current?.start();
          startParallax();
        });
        skip.current = finish;

        let current = -1;
        const show = (i: number) => {
          if (i === current) return;
          if (current >= 0) gsap.set(frames[current], { autoAlpha: 0 });
          current = i;
          gsap.set(frames[i], { autoAlpha: 1 });
          gsap.fromTo(
            frames[i].firstElementChild,
            { scale: 1.25 },
            { scale: 1, duration: 1.4, ease: "power3.out", overwrite: true },
          );
          capCn.textContent = hero.intro[i].cn;
        };

        const assemble = () => {
          if (done) return;
          const host = el.getBoundingClientRect();
          const b = band.getBoundingClientRect();
          const r = peakSlot.getBoundingClientRect();
          const lastInner = frames[frames.length - 1].firstElementChild as HTMLElement;
          const s0 = Number(gsap.getProperty(lastInner, "scale")) || 1;

          gsap.set(flyer, {
            autoAlpha: 1,
            left: b.left - host.left,
            top: b.top - host.top,
            width: b.width,
            height: b.height,
          });
          gsap.set(flyerInner, { scale: s0 });
          gsap.set(band, { autoAlpha: 0 });

          const tl = gsap.timeline({ onComplete: finish });
          anims.push(tl);
          tl.to(
            flyer,
            {
              left: r.left - host.left,
              top: r.top - host.top,
              width: r.width,
              height: r.height,
              duration: 1.7,
              ease: "bysan",
            },
            0,
          )
            .to(flyerInner, { scale: 1, duration: 1.7, ease: "bysan" }, 0)
            .set(peakSlot, { autoAlpha: 1 }, 1.7)
            .set(flyer, { autoAlpha: 0 }, 1.7)
            .fromTo(
              others,
              { autoAlpha: 1, clipPath: "inset(100% 0% 0% 0%)" },
              {
                clipPath: "inset(0% 0% 0% 0%)",
                duration: 1.4,
                ease: "expo.out",
                stagger: { each: 0.12, from: "center" },
              },
              1.35,
            )
            .fromTo(
              otherInners,
              { scale: 1.3, yPercent: 14 },
              {
                scale: 1,
                yPercent: 0,
                duration: 1.8,
                ease: "expo.out",
                stagger: { each: 0.12, from: "center" },
              },
              1.35,
            );
        };

        const play = () => {
          const clip = { v: 50 };
          const flip = { v: 0 };
          const tl = gsap.timeline();
          anims.push(tl);
          tl.to(loader, { autoAlpha: 0, duration: 0.4 }, 0)
            .to(horizon, { scaleX: 1, duration: 1.2, ease: "expo.inOut" }, 0.1)
            .call(() => show(0), undefined, 0.9)
            .to(
              clip,
              {
                v: 0,
                duration: 1.6,
                ease: "power4.inOut",
                onUpdate: () => {
                  band.style.clipPath = `inset(${clip.v}% 0% ${clip.v}% 0%)`;
                },
              },
              0.9,
            )
            .to(horizon, { autoAlpha: 0, duration: 0.2 }, 1.1)
            .to(chrome, { autoAlpha: 1, duration: 0.8, stagger: 0.06, ease: "power2.out" }, 1.2)
            .to(
              flip,
              {
                v: frames.length - 1,
                duration: 2.9,
                ease: "power2.in",
                onUpdate: () => show(Math.round(flip.v)),
              },
              1.1,
            )
            .set(logo, { autoAlpha: 1 }, 2.6)
            .to(chrome, { autoAlpha: 0, duration: 0.4 }, 4.0)
            .call(assemble, undefined, 4.3);
        };

        let loaded = 0;
        const shown = { v: 0 };
        imgs.forEach((img) => {
          const ok = () => loaded++;
          img.decode().then(ok, ok);
        });
        let begun = false;
        const begin = () => {
          if (begun || killed) return;
          begun = true;
          gsap.ticker.remove(tick);
          clearTimeout(fallback);
          loaderNum.textContent = "100";
          play();
        };
        const tick = () => {
          shown.v += ((loaded / imgs.length) * 100 - shown.v) * 0.12;
          loaderNum.textContent = String(Math.round(shown.v)).padStart(3, "0");
          if (loaded >= imgs.length && shown.v > 99.4) begin();
        };
        const fallback = setTimeout(() => begin(), 5000);
        const failsafe = setTimeout(() => finish(), 12000);
        gsap.ticker.add(tick);

        const peakLayer = q("[data-peak]")[0] as HTMLElement;
        const peakWindow = q("[data-peak-window]")[0] as HTMLElement;
        const peakMedia = q("[data-peak-media]")[0] as HTMLElement;
        const peakImg = peakMedia.querySelector("img") as HTMLImageElement;
        const geo = { W: 1, H: 1, sx: 0, sy: 0, sw: 1, sh: 1, ar: 1 };
        const zoom = { e: 0 };
        const cover = (w: number, h: number) => Math.max(w / geo.ar, h);
        const applyZoom = () => {
          const { W, H, sx, sy, sw, sh } = geo;
          const e = zoom.e;
          if (e >= 1) {
            peakWindow.style.transform = "";
            peakMedia.style.transform = "";
            return;
          }
          const w = sw + (W - sw) * e;
          const h = sh + (H - sh) * e;
          const k = cover(w, h) / cover(W, H);
          peakWindow.style.transform = `translate3d(${sx * (1 - e)}px, ${sy * (1 - e)}px, 0) scale(${w / W}, ${h / H})`;
          peakMedia.style.transform = `scale3d(${(k * W) / w}, ${(k * H) / h}, 1)`;
        };
        const measure = () => {
          geo.W = el.clientWidth;
          geo.H = el.clientHeight;
          geo.sx = peakSlot.offsetLeft;
          geo.sy = peakSlot.offsetTop;
          geo.sw = peakSlot.offsetWidth;
          geo.sh = peakSlot.offsetHeight;
          geo.ar = peakImg.naturalWidth && peakImg.naturalHeight ? peakImg.naturalWidth / peakImg.naturalHeight : geo.W / geo.H;
          const mw = Math.max(geo.W, geo.H * geo.ar);
          const mh = Math.max(geo.W / geo.ar, geo.H);
          Object.assign(peakMedia.style, {
            left: `${(geo.W - mw) / 2}px`,
            top: `${(geo.H - mh) / 2}px`,
            width: `${mw}px`,
            height: `${mh}px`,
          });
          applyZoom();
        };
        measure();
        peakImg.addEventListener("load", measure);
        cleanups.push(() => {
          peakImg.removeEventListener("load", measure);
          peakWindow.style.transform = "";
          peakMedia.removeAttribute("style");
        });

        let peakOn = false;
        gsap
          .timeline({
            scrollTrigger: {
              trigger: el,
              start: "top top",
              end: "+=170%",
              pin: true,
              scrub: 1,
              onRefresh: measure,
              onUpdate: (self) => {
                const on = self.progress > 0.001;
                if (on === peakOn) return;
                peakOn = on;
                gsap.set(peakLayer, { autoAlpha: on ? 1 : 0 });
                if (on) movers.forEach((m) => m.y(0));
              },
            },
          })
          .fromTo(zoom, { e: 0 }, { e: 1, ease: "power3.inOut", duration: 1, onUpdate: applyZoom }, 0)
          .to(others, { yPercent: 102, ease: "power2.in", duration: 0.5, stagger: { each: 0.06, from: "edges" } }, 0)
          .fromTo(q("[data-peak-shade]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: "none" }, 0.62)
          .fromTo(q("[data-peak-line]"), { yPercent: 110 }, { yPercent: 0, duration: 0.3, stagger: 0.06, ease: "power3.out" }, 0.66)
          .fromTo(q("[data-peak-meta]"), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.25, stagger: 0.04 }, 0.78)
          .to({}, { duration: 0.2 });

        return () => {
          killed = true;
          clearTimeout(fallback);
          clearTimeout(failsafe);
          gsap.ticker.remove(tick);
          anims.forEach((a) => a.kill());
          cleanups.forEach((fn) => fn());
        };
      });
    },
    { scope: root },
  );

  return (
    <section
      id="top"
      ref={root}
      className="relative flex h-dvh flex-col justify-end overflow-hidden bg-paper"
    >
      <div className="absolute top-1/2 left-1/2 z-10 -translate-x-1/2 -translate-y-1/2 select-none">
        <Image
          data-logo
          data-intro-hide
          src="/BysanLogo.svg"
          alt="彼山设计 Bysan"
          width={477}
          height={259}
          loading="eager"
          draggable={false}
          className="pointer-events-none h-auto w-[min(28vw,240px)] select-none"
        />
      </div>

      <ul className="flex w-full items-end gap-[1vw]">
        {hero.mountain.map((f, i) => (
          <li
            key={f.src}
            data-item
            data-intro-hide
            className="group relative flex-1 overflow-hidden"
            style={{ height: `calc(${PEAK} * ${SHAPE[i].ratio})` }}
          >
            <div className="absolute inset-0">
              <div className="absolute inset-0 transition-transform duration-700 ease-expo group-hover:scale-105">
                <Image
                  src={f.src}
                  alt={f.cn}
                  fill
                  sizes="20vw"
                  loading={i === PEAK_INDEX ? "eager" : "lazy"}
                  className="object-cover"
                />
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div data-peak className="pointer-events-none invisible absolute inset-0 z-30">
        <div data-peak-window className="absolute inset-0 origin-top-left overflow-hidden">
          <div data-peak-media className="absolute inset-0">
            <Image src={peak.src} alt="" fill sizes="100vw" className="object-cover" />
          </div>
          <div
            data-peak-shade
            className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/15 to-black/0"
          />
        </div>
        <div className="grid-swiss absolute inset-x-0 bottom-0 items-end pb-[5vh] text-white">
          <p data-peak-meta className="t-label col-span-3">
            彼山
          </p>
          <h1 className="t-title col-span-9 whitespace-nowrap">
            {hero.statement.map((line) => (
              <span key={line} className="mask">
                <span data-peak-line className="block">
                  {line}
                </span>
              </span>
            ))}
          </h1>
          <p data-peak-meta className="t-label col-span-3 col-start-10 mt-[3vh] text-right text-white/70">
            {peak.cn}
          </p>
        </div>
      </div>

      <div data-intro className="absolute inset-0 z-40">
        <div data-loader className="absolute inset-0 flex items-center justify-center">
          <p className="t-label tabular text-mute">
            载入 <span data-loader-num>000</span>
          </p>
        </div>

        <div data-horizon className="absolute inset-x-0 top-1/2 h-px bg-ink" />

        <div
          data-band
          className="absolute inset-x-0 top-1/2 h-[48vh] -translate-y-1/2 overflow-hidden"
          style={{ clipPath: "inset(50% 0% 50% 0%)" }}
        >
          {hero.intro.map((f) => (
            <div key={f.src} data-frame className="invisible absolute inset-0 overflow-hidden">
              <div className="absolute inset-0">
                <Image src={f.src} alt="" fill sizes="100vw" loading="eager" className="object-cover" />
              </div>
            </div>
          ))}
        </div>

        <div data-flyer className="invisible absolute inset-0 overflow-hidden">
          <div className="absolute inset-0">
            <Image src={peak.src} alt="" fill sizes="100vw" className="object-cover" />
          </div>
        </div>

        <p data-intro-chrome className="t-label invisible absolute top-[14px] left-[var(--margin)]">
          彼山
        </p>
        <button
          type="button"
          data-intro-chrome
          onClick={() => skip.current()}
          className="t-label invisible absolute top-[14px] right-[var(--margin)] cursor-pointer"
        >
          跳过
        </button>
        <p data-intro-chrome className="t-label invisible absolute bottom-[14px] left-[var(--margin)]">
          <span data-cap-cn />
        </p>
        <p
          data-intro-chrome
          className="t-label invisible absolute right-[var(--margin)] bottom-[14px] text-mute"
        >
          城市 · 商业 · 生活方式
        </p>
      </div>
    </section>
  );
}
