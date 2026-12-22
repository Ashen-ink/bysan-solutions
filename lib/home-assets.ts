export async function loadHomeAssets(root: HTMLElement, signal: AbortSignal, progress: (value: number) => void) {
  const sources = new Set<string>();
  for (const image of root.querySelectorAll("img")) {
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
