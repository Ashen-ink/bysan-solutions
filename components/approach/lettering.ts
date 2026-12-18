import { cameraAt, type Frame } from "./camera";
import { floorEdge, site, step, upperEdge } from "./step";

// The type shares the drawing's eased progress, including on reverse scroll.
// Unmasked text stays in the DOM in reading order for the static version.
export function createLettering(stage: HTMLElement) {
  const get = (selector: string) => stage.querySelector<HTMLElement>(selector)!;
  const plot = get(".approach-strategy");
  const print = get(".approach-site");
  const stamp = get(".approach-site .approach-lead");
  const section = get(".approach-section");
  const premise = get(".approach-section .approach-lead");
  const scope = get(".approach-scope");
  const guidelines = get(".approach-guidelines");
  const rules = get(".approach-rules");
  const frontage = get(".approach-frontage");
  const tenants = get(".approach-frontage .approach-lead");
  const opening = get(".approach-opening");
  const captions = [plot, stamp, section, premise, scope, guidelines, rules, frontage, tenants, opening];

  let width = 0, height = 0, printScale = 1, portrait = false;
  let imprint: HTMLElement | null = null;
  const middleX = site.x + site.width / 2;
  const middleY = site.y + site.depth / 2;

  function measure(frame: Frame, clearance: number, still: boolean) {
    width = stage.clientWidth;
    height = stage.clientHeight;
    portrait = width <= height || (width < 760 && height > 520);
    stage.toggleAttribute("data-portrait", portrait);
    printScale = cameraAt(site.reading, width, height, frame).scale;
    stage.style.setProperty("--reading-top", Math.ceil(clearance) + "px");
    const w = site.width * printScale;
    const h = site.depth * printScale;
    plot.style.setProperty("--site-width", w + "px");
    plot.style.setProperty("--site-height", h + "px");
    // Fit the complete paragraph, including its translated line breaks. For
    // a small site, use the paper margin rather than miniaturising the type.
    plot.removeAttribute("data-margin");
    plot.removeAttribute("data-stamp");
    stamp.removeAttribute("style");
    const fits = !still && w >= 316 && print.scrollHeight <= Math.ceil(h) && print.scrollWidth <= Math.ceil(w);
    imprint = still ? null : fits ? plot : stamp;
    plot.toggleAttribute("data-margin", !fits);
    plot.toggleAttribute("data-stamp", imprint === stamp);
    plot.style.removeProperty("transform");
    plot.style.removeProperty("clip-path");
  }

  function opacity(node: HTMLElement, amount: number) {
    const value = String(amount);
    if (node.style.opacity !== value) node.style.opacity = value;
  }

  // A soft printing edge follows the direction in which each element is built.
  function reveal(node: HTMLElement, amount: number, direction: string) {
    if (amount <= 0 || amount >= 1) {
      node.style.removeProperty("mask-image");
      return;
    }
    const edge = 152 * amount - 26;
    node.style.maskImage = `linear-gradient(${direction}, #000 ${edge - 26}%, transparent ${edge + 26}%)`;
  }

  function paint(p: number, frame: Frame, t: number) {
    const ink = step(p, 0.48, 0.733);
    if (imprint !== plot) {
      opacity(plot, step(p, 0.63, 0.788) * (1 - step(p, 0.94, 1.015)));
    }
    if (imprint) {
      // Match the plot in world space. At this point the camera is still
      // perpendicular to the pavement, so the exact section is horizontal.
      const cut = (floorEdge(p) - site.y) / site.depth;
      opacity(imprint, cut > 0 ? ink : 0);
      if (ink && cut > 0) {
        const camera = cameraAt(p, width, height, frame);
        const { x, y } = camera.project([middleX, middleY, 0.008]);
        imprint.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${camera.scale / printScale})`;
        imprint.style.clipPath = `inset(0 0 ${Math.max(0, 1 - cut) * 100}% 0)`;
      }
    }

    // Enter with the upper floor, then read from the section to the roof.
    const lift = Math.min(1, Math.max(0, (site.x + site.width - upperEdge(p)) / site.width));
    const close = 1 - step(p, 1.58, 1.765);
    opacity(section, lift * close);
    reveal(premise, lift, "to left");
    const scopeIn = step(p, 1.126, 1.18);
    opacity(guidelines, scopeIn * close);
    opacity(scope, portrait ? 1 - step(p, 1.305, 1.391) : 1);
    const roof = step(p, portrait ? 1.391 : 1.357, 1.516);
    opacity(rules, roof);
    reveal(rules, roof, "to bottom");

    // Daylight travels along the shopfront before the terrace fills up.
    const lit = step(p, 2.13, 2.43);
    const occupied = step(p, 2.38, 2.68);
    opacity(frontage, lit * (1 - step(t, 10.4, 10.77)));
    reveal(tenants, lit, "to right");
    opacity(opening, occupied);
    reveal(opening, occupied, "to right");
  }

  return {
    measure,
    paint,
    destroy() {
      stage.style.removeProperty("--reading-top");
      stage.removeAttribute("data-portrait");
      plot.removeAttribute("data-margin");
      plot.removeAttribute("data-stamp");
      for (const caption of captions) caption.removeAttribute("style");
    },
  };
}
