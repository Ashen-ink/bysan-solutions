import type { HomeLanguage } from "./home";

type Chapter = {
  title: string;
  lead: string;
  body: string;
};

type Approach = {
  title: string;
  opening: string;
  research: Chapter;
  strategy: Chapter;
  design: Chapter & { guidelines: string };
  operations: Chapter;
  views: string[];
};

export const approach: Record<HomeLanguage, Approach> = {
  zh: {
    title: "工作方式",
    opening: "研究、策划、设计与运营",
    research: {
      title: "行业研究积累",
      lead: "彼山长期关注城市中的商业空间。\n我们的研究包括本地市场研判、\n品牌访谈与商业案例研究。",
      body: "我们通过本地市场研判、品牌访谈与案例研究，\n持续观察商业业态和人群需求的变化。\n这些积累为我们理解本地市场、\n判断商业趋势提供了更长远的趋势。",
    },
    strategy: {
      title: "商业策划与定位",
      lead: "彼山关注场地、\n商业与生活方式\n之间的关系。",
      body: "我们通过研究明确项目定位，\n开展内容、体验与空间策划，\n为后续设计和运营提供依据。",
    },
    design: {
      title: "空间设计与场景营造",
      lead: "空间设计\n常常始于限制。",
      body: "从空间布局与体量入手，彼山的设计工作涵盖建筑、景观与室内，并延伸至灯光、导视和场景细节。",
      guidelines: "制定商业氛围营造原则与店铺设计导则，使整体空间在尺度、界面和氛围上有所呼应。",
    },
    operations: {
      title: "运营实操与资源整合",
      lead: "在设计深化阶段，彼山便与意向品牌\n共同梳理经营内容和空间需求。",
      body: "我们为具体空间匹配品牌与商业内容，\n与客户一起细化经营场景，制定运营计划。",
    },
    views: ["城市街区", "一层平面", "二层平面", "建筑剖面", "沿街立面", "露台"],
  },
  en: {
    title: "Our approach",
    opening: "Research, strategy, design and operations",
    research: {
      title: "Industry research",
      lead: "Bysan has long studied commercial spaces in cities. We assess local markets, interview brands and study commercial projects.",
      body: "Through this work, we track how retail formats and people’s needs change. Years of observations give us a longer view of local markets and the direction of the industry.",
    },
    strategy: {
      title: "Strategy & positioning",
      lead: "We study how a place connects commerce with daily life.",
      body: "Research shapes the positioning of each project. We plan its programme, experiences and spaces to guide design and operations.",
    },
    design: {
      title: "Spatial design & placemaking",
      lead: "Design often starts with constraints.",
      body: "Starting with layout and massing, we work across architecture, landscape and interiors, down to the lighting, signage and details of each setting.",
      guidelines: "We set principles for the character of the space and draw up shop design guidelines to bring scale, frontages and atmosphere into harmony.",
    },
    operations: {
      title: "Operations & partnerships",
      lead: "While the design is still taking shape, we work with prospective tenants to define what they will offer and the space they need.",
      body: "We match brands and activities to each space, then work with our clients to plan how it will run day to day.",
    },
    views: ["City blocks", "Ground floor", "Upper floor", "Section", "Street frontage", "Terrace"],
  },
};
