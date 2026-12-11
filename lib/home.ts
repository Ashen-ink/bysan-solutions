export type HomeLanguage = "zh" | "en";

export const homeCopy: Record<HomeLanguage, { slogan: string[]; ribbonLabel: string }> = {
  zh: {
    slogan: ["以策划、设计与运营，", "探索城市与空间的更多可能。"],
    ribbonLabel: "项目封面，可使用触控板横滑、鼠标拖动或左右方向键浏览",
  },
  en: {
    slogan: ["Exploring more possibilities for cities and spaces", "through strategy, design and operations."],
    ribbonLabel: "Project covers. Browse with a trackpad, mouse drag, or left and right arrow keys.",
  },
};
