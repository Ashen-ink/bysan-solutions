import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";

type Direction = -1 | 1;
type Slide = { current: number; previous: number | null; direction: Direction };
type Target = { index: number; direction: Direction };

const motionQuery = "(prefers-reduced-motion: reduce)";
const restingTime = 7000;
const serverSnapshot = () => false;
const reducedMotion = () => window.matchMedia(motionQuery).matches;
const pageHidden = () => document.hidden;

function subscribeMotion(notify: () => void) {
  const query = window.matchMedia(motionQuery);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}

function subscribeVisibility(notify: () => void) {
  document.addEventListener("visibilitychange", notify);
  return () => document.removeEventListener("visibilitychange", notify);
}

export function useCarousel(count: number, suspended = false) {
  const imageRefs = useRef<(HTMLImageElement | null)[]>([]);
  const failed = useRef(new Set<number>());
  const [slide, setSlide] = useState<Slide>({ current: 0, previous: null, direction: 1 });
  const [target, setTarget] = useState<Target>({ index: 0, direction: 1 });
  const reduced = useSyncExternalStore(subscribeMotion, reducedMotion, serverSnapshot);
  const hidden = useSyncExternalStore(subscribeVisibility, pageHidden, serverSnapshot);
  const canPlay = !reduced && !hidden && !suspended;
  const duration = reduced ? 0 : 1700;

  const adjacent = useCallback((from: number, direction: Direction) => {
    for (let offset = 1; offset < count; offset++) {
      const index = (from + offset * direction + count) % count;
      if (!failed.current.has(index)) return index;
    }
    return from;
  }, [count]);

  const step = useCallback((direction: Direction) => {
    setTarget(last => ({ index: adjacent(last.index, direction), direction }));
  }, [adjacent]);

  useEffect(() => {
    if (count < 2 || slide.previous !== null) return;
    let cancelled = false;
    let timer: number | undefined;
    async function show(index: number, direction: Direction) {
      const image = imageRefs.current[index];
      if (!image) return;
      try {
        await image.decode();
      } catch {
        if (!cancelled) {
          failed.current.add(index);
          const next = adjacent(index, direction);
          if (next !== index) setTarget({ index: next, direction });
        }
        return;
      }
      if (cancelled) return;
      failed.current.delete(index);
      if (index !== slide.current) {
        if (index !== target.index) setTarget({ index, direction });
        setSlide({ current: index, previous: reduced ? null : slide.current, direction });
      } else if (canPlay) {
        timer = window.setTimeout(() => {
          const next = adjacent(index, 1);
          if (next !== index) void show(next, 1);
        }, restingTime);
      }
    }
    void show(target.index, target.direction);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [adjacent, canPlay, count, reduced, slide, target]);

  useLayoutEffect(() => {
    if (slide.previous === null) return;
    const frame = imageRefs.current[slide.current]?.parentElement;
    if (!frame) return;
    const transition = frame.animate([
      { transform: `translateX(${slide.direction * 100}%)` },
      { transform: "translateX(0)" },
    ], {
      duration,
      easing: getComputedStyle(frame).getPropertyValue("--glide").trim(),
      fill: "both",
    });
    transition.onfinish = () => setSlide(last => ({ ...last, previous: null }));
    return () => {
      transition.onfinish = null;
      transition.cancel();
    };
  }, [slide.current, slide.previous, slide.direction, duration]);

  return { ...slide, imageRefs, duration, step };
}
