import type { HomeLanguage } from "./home";

export const approachOrder = ["research", "strategy", "agreement", "design", "operations"] as const;
export type ApproachChapter = typeof approachOrder[number];

type Chapter = {
  title: string;
  text: string;
};

type Approach = {
  title: string;
  chapters: Record<ApproachChapter, Chapter>;
  views: string[];
};

export const approach: Record<HomeLanguage, Approach> = {
  zh: {
    title: "工作方式",
    chapters: {
      research: {
        title: "行业研究积累",
        text: "彼山长期关注城市中的商业空间。我们通过本地市场研判、品牌访谈与商业案例研究，持续观察商业业态和人群需求的变化，为理解本地市场、判断商业趋势积累依据。",
      },
      strategy: {
        title: "商业策划与定位",
        text: "彼山关注场地、商业与生活方式之间的关系。我们通过研究明确项目定位，开展内容、体验与空间策划，为后续设计和运营提供依据。",
      },
      agreement: {
        title: "建立共识",
        text: "彼山与客户对照策划方案、经营需求和场地条件，明确哪些要求必须满足，哪些可以在设计中调整。双方确认后，将这些要求纳入设计任务书。",
      },
      design: {
        title: "空间设计与场景营造",
        text: "空间设计常常始于限制。从布局和体量入手，彼山的设计涵盖建筑、景观与室内，并延伸至灯光、导视和场景细节。我们制定商业氛围营造原则与店铺设计导则，让各处空间在尺度、界面和氛围上有所呼应。",
      },
      operations: {
        title: "运营实操与资源整合",
        text: "在设计深化阶段，彼山便与意向品牌共同梳理经营内容和空间需求。我们为具体空间匹配品牌与商业内容，与客户一起细化经营场景，制定运营计划。",
      },
    },
    views: ["城市街区示意", "首层平面示意", "二层平面示意", "建筑剖面示意", "沿街立面示意", "空间使用示意"],
  },
  en: {
    title: "Our approach",
    chapters: {
      research: {
        title: "Industry research",
        text: "Bysan has long studied commercial spaces in cities. Through local market analysis, brand interviews and case studies, we track changes in retail formats and what people need. This work helps us understand local markets and recognise broader shifts.",
      },
      strategy: {
        title: "Strategy & positioning",
        text: "We study the relationship between place, commerce and daily life. Research helps us define the project’s positioning and plan its programme, experiences and spaces, setting a direction for design and operations.",
      },
      agreement: {
        title: "Agreeing on the brief",
        text: "We review the strategy, operating needs and site constraints with the client to distinguish what the project must deliver from what can still change. We record those decisions in the design brief.",
      },
      design: {
        title: "Spatial design & placemaking",
        text: "Design often starts with constraints. From layout and massing, we work across architecture, landscape and interiors, down to lighting, wayfinding and details. Principles for the commercial setting and shop design guidelines bring scale, frontages and atmosphere together.",
      },
      operations: {
        title: "Operations & partnerships",
        text: "As the design develops, we work with prospective tenants to define what they will offer and what space they need. We match brands and commercial programmes to individual spaces and develop an operating plan with the client.",
      },
    },
    views: ["Illustrative city blocks", "Illustrative ground-floor plan", "Illustrative upper-floor plan", "Illustrative building section", "Illustrative street frontage", "Illustrative scene in use"],
  },
};
