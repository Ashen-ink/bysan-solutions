export type HomeLanguage = "zh" | "en";

export const homeCopy: Record<HomeLanguage, { slogan: string[]; ribbonLabel: string }> = {
  zh: {
    slogan: ["以策划、设计与运营，", "探索城市与空间的更多可能。"],
    ribbonLabel: "项目封面，可用触控板横滑、鼠标拖动或左右方向键浏览，点击或按回车键打开项目",
  },
  en: {
    slogan: ["Exploring more possibilities for cities and spaces", "through strategy, design and operations."],
    ribbonLabel: "Browse projects with a trackpad, mouse drag, or arrow keys. Click or press Enter to open a project.",
  },
};
