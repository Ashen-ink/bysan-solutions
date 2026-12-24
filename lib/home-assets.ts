function entryImages(root: HTMLElement) {
  if (!window.matchMedia("(max-width: 760px), (hover: none)").matches) return root.querySelectorAll("img");

  // The ribbon is about to scroll to its middle copy. Include both neighbours
  // even before it has moved, plus any additional covers visible in landscape.
  const logos = root.querySelectorAll<HTMLImageElement>(".brand-intro img");
  const covers = [...root.querySelectorAll<HTMLImageElement>(".project-ribbon-image")];
  const center = covers.findIndex(image => !image.closest("[aria-hidden=true]"));
  if (center < 0) return logos;
  const radius = Math.ceil(root.clientWidth / (2 * (covers[center].clientWidth || 148)));
  return [...logos, ...covers.slice(center - radius, center + radius + 1)];
}

export async function loadHomeAssets(root: HTMLElement, signal: AbortSignal, progress: (value: number) => void) {
  const sources = new Set<string>();
  for (const image of entryImages(root)) {
    image.loading = "eager";
    sources.add(image.currentSrc || image.src);
  }

  const page = new Promise<void>(resolve => {
    if (document.readyState === "complete") resolve();
    else window.addEventListener("load", () => resolve(), { once: true, signal });
  });

  let completed = 0;
  // During client navigation, promoting a lazy DOM image can reset its
  // current request. Decode each URL once against a stable image instead.
  const images = Array.from(sources, src => {
    const image = new Image();
    image.src = src;
    return image.decode();
  });
  const assets = [page, document.fonts.ready, ...images];
  await Promise.all(assets.map(async asset => {
    await asset;
    if (!signal.aborted) progress(++completed / assets.length);
  }));
}
