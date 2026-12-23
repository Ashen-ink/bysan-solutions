import assert from "node:assert/strict";
import { test } from "node:test";
import { assetUrl } from "./asset-url";

test("project preloads use ASCII URLs that resolve to the original filenames", () => {
  for (const file of [
    "/projects/44-和畅睦邻中心·无锡/封面.jpg",
    "/projects/01-瑞安COMMUNITY+研究/封面.jpg",
    "/projects/A&B/配图/50% #1?.png",
  ]) {
    const url = assetUrl(file);
    assert.match(url, /^\/projects\/[!-~]+$/);
    assert.equal(decodeURIComponent(new URL(url, "https://example.com").pathname), file);
    assert.doesNotThrow(() => new Headers({ Link: `<${url}>; rel=preload; as=image` }));
  }
});
