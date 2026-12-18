import { anchor } from "./anchors";
import { inspectionLens, rooms } from "./rooms";
import { step } from "./step";

// Text and its projected dot are two hit areas for one keyboard control.
// Reveal the actual part once, then leave the frame completely still.
export function inspect(stage: HTMLElement, invalidate: () => void) {
  const lens = inspectionLens(invalidate);
  const items = Array.from(stage.querySelectorAll<HTMLLIElement>("li[data-note]"));
  const buttons = items.map((item) => item.querySelector("button")!);
  buttons.forEach((button, i) => button.toggleAttribute("data-room", !!rooms[anchor(i, 0).detail]));
  const lines = stage.querySelectorAll<SVGGElement>("g[data-note]");
  let active = -1,
    pinned = -1,
    part = -1,
    changedAt = 0,
    scroll = 0,
    from = 0;
  function preview(index: number) {
    if (active === index) return;
    if (active !== -1) {
      items[active].removeAttribute("data-lit");
      lines[active].removeAttribute("data-lit");
    }
    active = index;
    changedAt = performance.now();
    if (index !== -1) {
      scroll = window.scrollY;
      items[index].dataset.lit = "";
      lines[index].dataset.lit = "";
      part = index;
      from = 0;
    }
    invalidate();
  }
  function pin(index: number) {
    if (pinned !== -1) buttons[pinned].ariaPressed = "false";
    if (index !== pinned) lens.select(index, index < 0 ? undefined : anchor(index, 0).detail);
    pinned = index;
    if (index !== -1) buttons[index].ariaPressed = "true";
    preview(index);
  }
  function indexOf(target: EventTarget | null) {
    if (!(target instanceof Element)) return -1;
    const element = target.closest<HTMLElement | SVGGElement>("[data-note]");
    if (!element || !stage.contains(element)) return -1;
    const k = Number(element.dataset.note);
    return buttons[k]?.disabled ? -1 : k;
  }
  const events = new AbortController();
  const opts = { signal: events.signal };
  stage.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType !== "touch" && pinned === -1) preview(indexOf(e.target));
    },
    opts,
  );
  stage.addEventListener("pointerleave", () => preview(pinned), opts);
  stage.addEventListener(
    "click",
    (e) => {
      const key = indexOf(e.target);
      pin(key === pinned ? -1 : key);
    },
    opts,
  );
  stage.addEventListener(
    "focusin",
    (e) => {
      if (e.target instanceof Element && e.target.matches("button:focus-visible")) {
        pin(-1);
        preview(indexOf(e.target));
      }
    },
    opts,
  );
  stage.addEventListener(
    "focusout",
    (e) => {
      if (e.target instanceof Element && e.target.matches("button")) pin(-1);
    },
    opts,
  );
  document.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape") pin(-1);
    },
    opts,
  );

  return {
    closeUp: lens.read,
    accent(progress: number) {
      if (active !== -1 && (buttons[active].disabled || Math.abs(window.scrollY - scroll) > 36)) pin(-1);
      if (part === -1) return;
      const up = active !== -1;
      const t = step(performance.now() - changedAt, 0, up ? 420 : 242);
      const amount = up ? t : from * (1 - t);
      if (up) from = amount;
      if (t < 1) invalidate();
      else if (!up) {
        part = -1;
        return;
      }
      return { ...anchor(part, progress), amount };
    },
    destroy() {
      events.abort();
      buttons.forEach((button, k) => {
        button.disabled = true;
        button.removeAttribute("data-room");
        button.ariaPressed = "false";
        items[k].removeAttribute("data-lit");
        lines[k].removeAttribute("data-lit");
        lines[k].removeAttribute("style");
      });
    },
  };
}
