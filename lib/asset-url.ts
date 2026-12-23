// React can put eager image URLs in the Link response header. Encode raw
// public paths by segment, leaving the original paths intact for fs and sharp.
export function assetUrl(path: string) {
  return path.split("/").map(encodeURIComponent).join("/");
}
