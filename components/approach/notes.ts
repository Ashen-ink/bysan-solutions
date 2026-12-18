import type { Camera } from "./camera";
import { anchor } from "./anchors";
import { step } from "./step";

// Arrival and departure measured in viewport heights from the start of the opening.
const windows = [
  [2.91, 3.635],
  [4.318, 5.05],
  [5.85, 6.78],
  [7.66, 8.341],
];

function measure(el: HTMLElement) {
  return { el, width: el.offsetWidth, height: el.offsetHeight };
}
function move(el: HTMLElement, x: number, y: number, opacity: number) {
  el.style.transform = `translate3d(${x}px,${y}px,0)`;
  el.style.opacity = String(opacity);
  el.style.pointerEvents = opacity > 0.55 ? "auto" : "none";
}

export function makeNotes(root: HTMLElement, width: number, height: number, narrow: boolean, clearance: number) {
  const inset = narrow ? Math.min(32, 0.052 * width) : Math.min(134, 0.038 * width);
  const chapters = Array.from(root.querySelectorAll<HTMLElement>(".approach-chapter")).map((article, i) => {
    const lead = measure(article.querySelector<HTMLElement>(".approach-words")!);
    const groups = article.querySelectorAll<SVGGElement>("svg > g");
    const notes = Array.from(article.querySelectorAll<HTMLElement>("li")).map((li, k) => {
      const paths = groups[k].querySelectorAll("path");
      const dot = groups[k].querySelector("circle")!;
      const button = li.querySelector("button")!;
      const heading = li.querySelector("span")!;
      return {
        ...measure(li),
        paths,
        dot,
        button,
        group: groups[k],
        first: Math.min(heading.offsetHeight, parseFloat(getComputedStyle(li).lineHeight)),
      };
    });
    const [start, end] = windows[i];
    return { article, lead, notes, start, end };
  });

  const topSpace = Math.max(...chapters.map(({ lead, notes }) => Math.max(lead.height, notes[1].height)));
  const bottomSpace = Math.max(...chapters.map(({ notes }) => Math.max(notes[0].height, notes[2].height)));
  const head = Math.max(clearance + 6, height * 0.155);
  const upper = head + topSpace;
  const lower = height - Math.max(21, 0.124 * height) - bottomSpace;
  const center = narrow ? ((upper + lower) * 0.5) / height : 0.492;
  const span = narrow ? Math.max(0.145, (lower - upper - 0.083 * height) / height) : 0.875;

  function draw(t: number, p: number, camera: Camera) {
    chapters.forEach(({ article, lead, start, end, notes }, i) => {
      const visible = t > start && t < end + 0.3;
      article.toggleAttribute("data-out", !visible);
      if (!visible) {
        for (const note of notes)
          if (!note.button.disabled) {
            note.button.disabled = true;
            note.group.style.pointerEvents = "none";
          }
        return;
      }
      const ready = step(t, start, start + 0.286);
      const away = step(t, end, end + 0.202);
      const focus = ready - away;
      const y = narrow ? head : Math.max(height * 0.162, clearance + 12);
      move(lead.el, inset - 11 * (1 - ready) - 8 * away, y, focus);
      notes.forEach(({ el, paths, dot, button, group, width: w, height: h, first }, k) => {
        const zoom = camera.frame.closeUp;
        // The room fills the frame on inspection. Withdraw its own leader too,
        // so an annotation can never slice through the furniture or a guest.
        const retract = zoom ? step(zoom.amount, 0, zoom.index === 3 * i + k ? 0.63 : 0.26) : 0;
        const point = camera.project(anchor(3 * i + k, p).point);
        const right = k !== 0;
        const above = k === 1;
        const sign = right ? 1 : -1;
        const a = step(t, start + k * 0.054 + 0.014, start + k * 0.054 + 0.314);
        const b = step(t, end + k * 0.024, end + k * 0.024 + 0.209);
        const show = a - b;
        const text = step(show, 0.22, 0.98);
        const slide = 1 - text;
        const nx = right ? width - inset - w : inset;
        let x = nx,
          y = 0,
          aimX = 0,
          aimY = 0,
          reach = "";
        if (narrow) {
          x += 6 * slide * sign;
          const room = Math.max(0, lower - upper);
          const occupancy = i < 2 ? room : Math.min(room, camera.scale * [16, 20, 37, 27][i]);
          const tighten = (room - occupancy) * 0.32;
          y = above ? upper - h + tighten : lower - tighten;

          const center = x + 0.5 * w;
          aimX = Math.max(center - w * 0.335, Math.min(center + w * 0.335, point.x));
          aimY = above ? y + h + 8 : y - 10;
          reach = `L${aimX},${aimY + (above ? 14 : -14)}`;
        } else {
          const row = above
            ? [0.194, 0.191, 0.166, 0.188][i]
            : k === 0
              ? [0.677, 0.719, 0.77, 0.782][i]
              : [0.662, 0.68, 0.755, 0.782][i];
          const drift = (point.y / height - row) * 0.088;
          x = nx + 10 * slide * sign;
          y = Math.max(clearance + 7, Math.min(height - h - height * 0.075, height * (row + drift) - first / 2));
          aimX = right ? x - 14 : x + w + 14;
          aimY = y + first / 2;
          reach = `L${aimX - Math.min(32, Math.abs(aimX - point.x) * 0.49) * sign},${aimY}`;
        }
        move(el, x, y, text);
        const passive = text < 0.55;
        if (button.disabled !== passive) button.disabled = passive;
        group.style.opacity = String(step(show, 0, 0.17) * (1 - retract));
        paths.forEach((path) => {
          path.setAttribute("d", `M${point.x},${point.y}${reach}L${aimX},${aimY}`);
          path.style.strokeDashoffset = String(1 - step(show, 0, 0.77));
        });
        dot.parentElement!.setAttribute("transform", `translate(${point.x} ${point.y})`);
        group.style.pointerEvents = passive || retract > 0.18 ? "none" : "auto";
        dot.setAttribute("r", String((narrow ? 3.65 : 4.2) * step(show, 0, 0.28)));
      });
    });
  }
  return { draw, center, span };
}
