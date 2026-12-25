import news from "@/lib/data/news.json";

// Studio totals include work beyond the published project selection.
export const homeFigures = [
  { value: "200+", zh: "项目", en: "Projects" },
  { value: "30+", zh: "城市", en: "Cities" },
  { value: "20+", zh: "伙伴", en: "Partners" },
  { value: news.more.count, zh: "长文", en: "Articles" },
  { value: 25137, zh: "读者", en: "Readers" },
] as const;

export const homeIntroduction = {
  zh: {
    heading: "关于彼山",
    text: [
      "彼山是一家专注于城市、商业",
      "与生活方式的咨询与设计机构。通过策划、设计与运营的跨领域协作，参与不同尺度的城市",
      "发展、项目开发与产品创新，探索空间",
      "价值与生活体验的持续提升。",
    ],
  },
  en: {
    heading: "About Bysan",
    text: [
      "Bysan is a design and consulting studio focused on cities, commerce ",
      "and everyday life. We bring strategy, design and operations together in urban development, ",
      "individual projects and new products. Our work explores how spaces ",
      "can serve people better over time.",
    ],
  },
};
