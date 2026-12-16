import { methodChapters } from "@/lib/home-method";

export async function loadHomeAssets(root: HTMLElement, signal: AbortSignal, progress: (value: number) => void) {
  const images = new Map<string, HTMLImageElement>();
  for (const image of root.querySelectorAll("img")) {
    image.loading = "eager";
    images.set(image.currentSrc || image.src, image);
  }

  for (const chapter of methodChapters) {
    for (const figure of chapter.figures) {
      const src = new URL(figure.image, document.baseURI).href;
      if (images.has(src)) continue;
      const image = new Image();
      image.src = src;
      images.set(src, image);
    }
  }

  const page = new Promise<void>(resolve => {
    if (document.readyState === "complete") resolve();
    else window.addEventListener("load", () => resolve(), { once: true, signal });
  });

  let completed = 0;
  const assets = [page, document.fonts.ready, ...Array.from(images.values(), image => image.decode())];
  await Promise.all(assets.map(async asset => {
    await asset;
    if (!signal.aborted) progress(++completed / assets.length);
  }));
}
