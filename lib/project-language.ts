import projectNames from "./data/project-names.en.json";

const names = new Map(Object.entries(projectNames));

export function englishName({ slug, en }: { slug: string; en: string }) {
  return names.get(slug) ?? en;
}

// The ribbon and client folders have no separate city column.
export function englishCoverName(cover: { slug: string; cn: string; en: string }) {
  const title = englishName(cover);
  const city = englishLabel(cover.cn.split("·")[1] ?? "");
  return city && !title.includes(city) ? `${title} · ${city}` : title;
}

const labels: Record<string, string> = {
  上海: "Shanghai", 成都: "Chengdu", 深圳: "Shenzhen", 多地: "Multiple cities", 武汉: "Wuhan", 杭州: "Hangzhou",
  北京: "Beijing", 长沙: "Changsha", 天津: "Tianjin", 徐州: "Xuzhou", 苏州: "Suzhou", 无锡: "Wuxi",
  衢州: "Quzhou", 赣州: "Ganzhou", 常州: "Changzhou", 嘉兴: "Jiaxing", 南通: "Nantong", 泉州: "Quanzhou",
  产品研究: "Product research", 社区营造: "Community building", 城市更新: "Urban renewal", 商业空间: "Retail",
  生活方式: "Lifestyle", 文化艺术: "Arts and culture", 公共空间: "Public space",
  瑞安产品研究: "Shui On research", 瑞安社区策划: "Shui On communities", 保利时光里: "Poly TIMES",
  新天地商业: "Xintiandi retail", "首开 LONG 街": "Shoukai LONG Street", 银泰城市更新: "Intime urban renewal",
  越界系列: "Beyond", 彼屯: "Between", 千禧城: "Millennium City",
  瑞安房地产: "Shui On Land", 万华投资集团: "Wide Horizon Group", 招商蛇口: "China Merchants Shekou",
  大悦城控股: "Grandjoy Holdings", 美团: "Meituan", 张江集团: "Zhangjiang Group",
  西虹桥公司: "West Hongqiao Development", 陆家嘴集团: "Lujiazui Group", 保利地产: "Poly Real Estate",
  武汉联投集团: "Wuhan Liantou Group", 首开集团: "Shokai Group", 新长宁集团: "New Changning Group",
  上海创邑资产: "CREATER Shanghai", 湖南环場商业: "Hunan Looyard", 天津轨道交通集团: "Tianjin Rail Transit Group",
  华润置地: "China Resources Land", 万科集团: "Vanke", 武汉青少年宫: "Wuhan Youth Palace",
  阿里银泰: "Alibaba Intime", 银泰商业集团: "Intime Retail", 锦和集团: "Jinhe Group", 陈一丹基金会: "Chen Yidan Foundation",
  上海地产集团: "Shanghai Land Group", 泰华集团: "Taihua Group", 新泽文商旅: "Xinze Culture, Retail & Tourism",
  上海博物馆: "Shanghai Museum", 云创产教融合园: "Yunchuang Industry and Education Park",
  希言文旅: "Xiyan Culture & Tourism", 新世纪百货: "New Century Department Store", 龙湖集团: "Longfor Group",
  南通天元置业: "Nantong Tianyuan Properties", 深圳市物资集团: "Shenzhen Materials Group", 德化酒庄: "Dehua Winery",
  万科: "Vanke", 首开: "Shokai", 阿里巴巴: "Alibaba", 银泰商业: "Intime Retail", 东原: "Dowell",
  麓湖: "Luxelakes", 上海当代艺术博览会: "ART021 Shanghai", 天津轨道交通: "Tianjin Rail Transit",
  中国建筑五局: "China Construction Fifth Engineering Bureau",
};

export function englishLabel(value: string) {
  return Object.hasOwn(labels, value) ? labels[value] : value;
}
