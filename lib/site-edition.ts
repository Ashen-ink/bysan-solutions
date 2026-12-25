export type SiteEdition = "public" | "internal";

// Only page URLs have two editions. Never rewrite media, downloads, API or share URLs.
export function publicPagePath(path: string) {
  const plain = path === "/private" ? "/" : path.replace(/^\/private\//, "/");
  return /^\/(?:projects(?:\/[a-z0-9-]+)?|research|contact)?$/.test(plain) ? plain : null;
}

export function pageForEdition(href: string, edition: SiteEdition) {
  const path = href.split(/[?#]/, 1)[0];
  const plain = publicPagePath(path);
  if (!plain) return href;
  const target = edition === "public" ? plain : plain === "/" ? "/private" : "/private" + plain;
  return target + href.slice(path.length);
}
