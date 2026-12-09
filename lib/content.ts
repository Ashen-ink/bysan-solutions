import projectsData from "@/lib/data/projects.json";

export type Project = Extract<(typeof projectsData)[number], { image: string }>;

const bySlug = new Map(projectsData.map((p) => [p.slug, p]));

const EN_FIX: Record<string, string> = {
  "minghua-wheel-shenzhen": "Minhua Ship Shenzhen",
  "huashan-river-shangan-park-wuhan": "Huashan River Park Wuhan",
  "poly-time-lane-chengdu": "Poly Times Chengdu",
  "poly-time-lane-hangzhou": "Poly Times Hangzhou",
};

export function project(slug: string): Project {
  const p = bySlug.get(slug);
  if (!p?.image) throw new Error(`Missing project cover: ${slug}`);
  return { ...p, en: EN_FIX[slug] ?? p.en };
}

export type Frame = { src: string; cn: string; en: string };

const frame = (slug: string): Frame => {
  const p = project(slug);
  return { src: p.image, cn: p.cn, en: p.en };
};

export const site = { cn: "彼山设计", en: "Bysan Solutions" };

export const hero = {
  mountain: [
    "lu1885-luli-shanghai",
    "zhangjiang-water-ring-shanghai",
    "luxe-lakes-water-town-a7-and-a8-chengdu",
    "poly-time-lane-chengdu",
    "c-park-shanghai",
  ].map(frame),
  intro: [
    { src: "/images/principles/3-2.jpg", cn: "LU1885陆里·上海", en: "LU1885 Shanghai" },
    frame("iag-art-museum-shanghai"),
    { src: "/images/principles/2-3.jpg", cn: "张江水环·上海", en: "Zhangjiang Water Ring Shanghai" },
    frame("looyard-changsha"),
    { src: "/images/principles/1-2.jpg", cn: "明华轮·深圳", en: "Minhua Ship Shenzhen" },
    frame("guangyu-city-metro-commercial-tianjin"),
    { src: "/images/principles/5-3.jpg", cn: "保利时光里·成都", en: "Poly Times Chengdu" },
    frame("meituan-drone-delivery"),
    { src: "/images/principles/4-3.jpg", cn: "上博东馆纪念品商店·上海", en: "Shanghai Museum East Store" },
    frame("hengshan-market-shanghai"),
    { src: "/images/principles/6-1.jpg", cn: "云创mix青年国度·衢州", en: "Mix Youth Land Quzhou" },
    frame("shanghai-museum-east-shop"),
    { src: "/images/principles/3-1.jpg", cn: "花山河上岸公园·武汉", en: "Huashan River Park Wuhan" },
    frame("luxe-lakes-water-town-a7-and-a8-chengdu"),
  ] satisfies Frame[],
  statement: ["以策划、设计与运营，", "探索城市与空间的更多可能。"],
  statementEn:
    "Exploring more possibilities for cities and spaces through strategy, design and operations.",
};

export const opening = {
  statement: ["以策划、设计与运营，", "探索城市与空间的更多可能。"],
  tagline: "城市 · 商业 · 生活方式",
};

const aboutPhrases =
  "彼山|是一家|专注于|城市、|商业与|生活方式的|咨询与|设计机构。|通过|策划、|设计与|运营的|跨领域协作，|参与|不同尺度的|城市发展、|项目开发与|产品创新，|探索|空间价值与|生活体验的|持续提升。".split(
    "|",
  );

const aboutLines = [
  "彼山是一家专注于",
  "城市、商业与生活方式的",
  "咨询与设计机构。",
  "通过策划、设计与运营的",
  "跨领域协作，",
  "参与不同尺度的城市发展、",
  "项目开发与产品创新，",
  "探索空间价值与",
  "生活体验的持续提升。",
];

export const about = {
  phrases: aboutPhrases,
  lines: aboutLines,
  text: aboutLines.join(""),
  partners:
    "彼山两位合伙人分别具有建筑设计与商业策划研究背景，为项目的空间成立与商业可持续提供保障。",
  stats: [
    { value: 200, suffix: "+", cn: "策划、设计与运营项目", en: "Projects" },
    { value: 30, suffix: "+", cn: "城市探索", en: "Cities" },
    { value: 20, suffix: "+", cn: "合作伙伴", en: "Partners" },
    { value: 25137, suffix: "", cn: "公众号读者", en: "Readers" },
  ],
};

export const renewal = {
  client: "招商蛇口",
  views: { before: "原貌", after: "现状" },
  statement: [
    "彼山设计为老业态实现商业复兴。",
    "我们研究建筑的历史与现状，重新制定运营模式与商业定位，让旧建筑重新成为近悦远来之地。",
  ],
  projects: [
    {
      name: "南海意库",
      before: "/images/projects/nanhai-yiku-sanyo-factory-1980s.jpg",
      after: "/images/projects/nanhai-yiku-green-facade.jpg",
    },
    {
      name: "明华轮",
      before: "/images/projects/minghua-ship-1980s.jpg",
      after: "/images/projects/minghua-ship-haishang-shijie.jpg",
    },
  ],
};

export const capabilities = {
  client: "瑞安集团",
  period: "2022—2026",
  controls: { previous: "上一张", next: "下一张" },
  disciplines: [
    {
      name: "片区规划",
      english: "District Planning",
      summary: "面向城市片区与大型综合开发，探索区域发展定位、空间结构与整体发展策略。",
    },
    {
      name: "项目策略",
      english: "Project Strategy",
      summary: "面向具体开发项目，构建项目定位、功能组合、业态规划与空间场景策略。",
    },
  ],
  statement: [
    "彼山设计为大型开发集团提供长期服务。",
    "我们从前期研究开始参与，并在定位、规划和运营的各个阶段持续与开发方合作。",
  ],
  projects: [
    { name: "奉贤南桥新天地", period: "2022—2025", area: "49.7 万㎡", image: "/images/projects/fengxian-nanqiao-xintiandi-shanghai.jpg", width: 1600, height: 1200 },
    { name: "瑞安徐泾", period: "2022", area: null, image: "/images/projects/xujing-panlong-aerial-shanghai.jpg", width: 2000, height: 1331 },
    { name: "杨浦滨江", period: "2023", area: "89.3 万㎡", image: "/images/projects/yangpu-riverside-night-shanghai.jpg", width: 1920, height: 1077 },
    { name: "青浦新城", period: "2023", area: "42.8 万㎡", image: "/images/projects/qingpu-new-city-project-shanghai.jpg", width: 1500, height: 1125 },
    { name: "三林新天地", period: "2025—2026", area: "72.4 万㎡", image: "/images/projects/sanlin-xintiandi-shanghai.jpg", width: 1600, height: 1200 },
  ],
};

export type Principle = {
  key: string;
  cn: [string, string];
  en: string;
  images: [Frame, Frame, Frame];
};

const p = (n: number, i: number, cn: string, en: string): Frame => ({
  src: `/images/principles/${n}-${i}.jpg`,
  cn,
  en,
});

export const principles: Principle[] = [
  {
    key: "文化",
    cn: ["以文化自觉", "理解城市。"],
    en: "Understanding cities through cultural awareness.",
    images: [
      p(1, 1, "麓湖A7&A8·成都", "Luxelakes A7 & A8 · Chengdu"),
      p(1, 2, "明华轮·深圳", "Minhua Ship · Shenzhen"),
      p(1, 3, "西虹桥·上海", "West Hongqiao · Shanghai"),
    ],
  },
  {
    key: "研策",
    cn: ["以深度研策", "发现价值。"],
    en: "Uncovering value through deep research and strategy.",
    images: [
      p(2, 1, "三林新天地·上海", "Sanlin Xintiandi · Shanghai"),
      p(2, 2, "无人机配送研究·美团", "Drone Delivery Research · Meituan"),
      p(2, 3, "张江水环·上海", "Zhangjiang Water Ring · Shanghai"),
    ],
  },
  {
    key: "场景",
    cn: ["以场景营造", "连接人群。"],
    en: "Connecting people through placemaking and experience creation.",
    images: [
      p(3, 1, "花山河上岸公园·武汉", "Huashan River Park · Wuhan"),
      p(3, 2, "LU1885陆里·上海", "LU1885 · Shanghai"),
      p(3, 3, "武汉新天地及壹方南馆·武汉", "Wuhan Xintiandi & One South Mall"),
    ],
  },
  {
    key: "内容",
    cn: ["以内容生态", "激活空间。"],
    en: "Activating spaces through curated content ecosystems.",
    images: [
      p(4, 1, "C PARK·上海", "C PARK · Shanghai"),
      p(4, 2, "iag美术馆·上海", "IAG Art Museum · Shanghai"),
      p(4, 3, "上博东馆纪念品商店·上海", "Shanghai Museum East Store"),
    ],
  },
  {
    key: "生长",
    cn: ["尊重每个项目", "独有的生长逻辑。"],
    en: "Respecting the unique growth logic of every project.",
    images: [
      p(5, 1, "泰华商城·苏州", "Taihua Mall · Suzhou"),
      p(5, 2, "保利时光里·杭州", "Poly Times · Hangzhou"),
      p(5, 3, "保利时光里·成都", "Poly Times · Chengdu"),
    ],
  },
  {
    key: "场所",
    cn: ["创造值得", "被记住的场所。"],
    en: "Creating places that people remember, use, and love.",
    images: [
      p(6, 1, "云创mix青年国度·衢州", "Mix Youth Land · Quzhou"),
      p(6, 2, "新世纪百货·常州", "New Century Dept. Store · Changzhou"),
      p(6, 3, "光屿城地铁商业·天津", "Guangyu City Metro Retail · Tianjin"),
    ],
  },
];

export const works = [
  "lu1885-luli-shanghai",
  "minghua-wheel-shenzhen",
  "huashan-river-shangan-park-wuhan",
  "zhangjiang-water-ring-shanghai",
  "luxe-lakes-water-town-a7-and-a8-chengdu",
  "iag-art-museum-shanghai",
  "meituan-drone-delivery",
  "poly-time-lane-chengdu",
  "sanlin-xintiandi-shanghai",
  "beitun-between-shanghai",
  "c-park-shanghai",
  "shanghai-museum-east-shop",
  "west-hongqiao-shanghai",
  "looyard-changsha",
  "guangyu-city-metro-commercial-tianjin",
  "ruian-community-research",
].map(project);

export const featured = {
  wide: project("minghua-wheel-shenzhen"),
  pair: [project("iag-art-museum-shanghai"), project("west-hongqiao-shanghai")],
  statement: { p: project("zhangjiang-water-ring-shanghai"), lines: ["科技赋能自然，", "水岸激活创新。"] },
  bleed: { p: project("lu1885-luli-shanghai"), line: "CBD里的松弛感飞地。" },
  note: { p: project("meituan-drone-delivery"), text: "探索无人配送与城市空间的融合，构建未来配送服务场景。" },
};

export const panorama = {
  opening: project("wuhan-xintiandi-and-one-square-wuhan"),
  about: project("huashan-river-shangan-park-wuhan"),
  featured: [
    { p: project("zhangjiang-water-ring-shanghai"), line: "科技赋能自然，水岸激活创新。" },
    { p: project("minghua-wheel-shenzhen") },
    { p: project("lu1885-luli-shanghai"), line: "CBD里的松弛感飞地。" },
    { p: project("shoukai-long-street-beijing") },
    { p: project("meituan-drone-delivery"), line: "探索无人配送与城市空间的融合，构建未来配送服务场景。" },
  ] as { p: Project; line?: string }[],
  clients: project("beyond-xiangde-li-shanghai"),
  services: project("xiaotian-lab-shanghai"),
};

export const atlas = {
  projects: projectsData.length,
  cities: new Set(projectsData.map((p) => p.city).filter((c) => c && c !== "多地")).size,
};

export const clients: { name: string; count: number }[][] = [
  [
    { name: "瑞安房地产", count: 10 },
    { name: "保利地产", count: 5 },
    { name: "美团", count: 1 },
  ],
  [
    { name: "大悦城控股", count: 3 },
    { name: "招商蛇口", count: 2 },
    { name: "万科集团", count: 2 },
  ],
  [
    { name: "华润置地", count: 1 },
    { name: "张江集团", count: 2 },
    { name: "陆家嘴集团", count: 1 },
  ],
  [
    { name: "首开集团", count: 2 },
    { name: "银泰商业集团", count: 3 },
    { name: "阿里巴巴", count: 1 },
  ],
  [
    { name: "上海博物馆", count: 1 },
    { name: "新长宁集团", count: 2 },
    { name: "锦和集团", count: 4 },
  ],
  [
    { name: "上海地产集团", count: 1 },
    { name: "陈一丹基金会", count: 2 },
  ],
  [
    { name: "万华投资集团", count: 1 },
    { name: "龙湖集团", count: 1 },
    { name: "东原集团", count: 1 },
  ],
];

export const services = [
  {
    cn: "策划与定位",
    word: "策划",
    en: "Strategy & Positioning",
    items: [
      ["客群与生活方式研究", "Customer and lifestyle research"],
      ["项目定位与价值定义", "Project and value positioning"],
      ["业态规划与组合设计", "Tenant mix and program planning"],
      ["商业模型设计", "Business model design"],
    ],
  },
  {
    cn: "空间设计与场景营造",
    word: "设计",
    en: "Spatial Design & Placemaking",
    items: [
      ["建筑设计", "Architectural design"],
      ["景观设计", "Landscape design"],
      ["室内设计", "Interior design"],
      ["场景设计与空间叙事", "Placemaking and spatial narrative"],
      ["专项设计协同", "Lighting, signage and coordination"],
    ],
  },
  {
    cn: "运营实操与资源整合",
    word: "运营",
    en: "Operations & Resource Integration",
    items: [
      ["空间运营", "Spatial operations"],
      ["社群运营", "Community operations"],
      ["品牌招商与主理人体系", "Leasing and curator system"],
      ["内容与活动运营", "Programming and events"],
      ["资源整合与跨界合作", "Resource integration and partnerships"],
    ],
  },
] as const;

export const contact = {
  email: "contact@bysan.com",
  lead: "无论是城市更新、商业空间还是社区营造，我们都可以从一次对话开始，帮助你找到项目的独特方向。",
  socials: [
    { label: "小红书", href: "https://www.xiaohongshu.com/user/profile/562a5cc54476084e974b7011" },
    { label: "微信公众号", href: null },
  ],
};

export const nav = [
  { cn: "关于", en: "About", href: "#about" },
  { cn: "理念", en: "Principles", href: "#principles" },
  { cn: "作品", en: "Works", href: "#works" },
  { cn: "客户", en: "Clients", href: "#clients" },
  { cn: "联系", en: "Contact", href: "#contact" },
];
