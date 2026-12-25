// Keep both scripts searchable independently of the current menu language.
const authors: Record<string, string> = {
  徐霆威: "Tingwei Xu", 彼山: "Bysan", 罗磊鑫: "Leixin Luo", 钟恩惠: "Enhui Zhong", 王晨歌: "Chenge Wang",
  洛特: "Luo Te", 锐裘: "Rui Qiu", 陈雅雯: "Yawen Chen", 刘佳钰: "Jiayu Liu", 未署名: "Anonymous",
  郭佳: "Jia Guo", 戴晓天: "Xiaotian Dai", 蔡宇驰徐霆威编译: "Yuchi Cai, Tingwei Xu",
  平平子: "Pingpingzi", 城市有意思: "City is Fun", 乔心: "Xin Qiao", 徐家波: "Jiabo Xu",
  城事设计节: "City Design Festival", 吴冠中: "Guanzhong Wu", 李悦: "Yue Li", 佐夫: "Zuofu",
  文森析: "Wensenxi", 孔令宜: "Lingyi Kong", 吴家伟: "Jiawei Wu", 黎韦韦: "Weiwei Li", 刘凡: "Fan Liu",
  麓湖生态城: "Luxelakes", 张弛: "Chi Zhang", 金婷: "Ting Jin", 唐乐: "Le Tang", 晨歌: "Chenge",
  彼山Ting: "Bysan Ting", "曾春兰（译写）": "Chunlan Zeng", 彼山团队: "Bysan team", 王峣: "Yao Wang",
};

export function authorNames(name: string) {
  return name.split(/[，+]|\s*-\s*/).map(part => authors[part] ?? part).join(" ");
}

export const projects: Record<string, string> = {
  武汉上岸公园: "Wuhan Huashan River Shang'an Park", 彼屯共创场: "Between Beitun", LU1885陆里: "LU1885 Luli",
  深圳明华轮: "Minghua Shenzhen", "彼趣实验室（BeFUN Digital Lab）": "BeFUN Digital Lab", "Paddy Lab小田实验室": "Paddy Lab",
  上博东馆: "Shanghai Museum East", 示场: "Shichang", 南海意库: "Nanhai E-Cool Nanhai Yiku",
  成都玉林路: "Yulin Road Chengdu", 珠海北山村: "Beishan Village Zhuhai", 成都麓湖: "Luxelakes Chengdu",
  福州烟台山: "Yantaishan Fuzhou", 北京DT51: "DT51 Beijing", 麓湖A7A8: "Luxelakes A7 A8",
  广州永庆坊: "Yongqing Fang Guangzhou", 深圳坂田万科广场: "Bantian Vanke Plaza Shenzhen",
  "锦沧文华广场（JC PLAZA）": "JC Plaza", 日本代官山: "Daikanyama Japan", 重庆戴家巷: "Daijia Lane Chongqing",
  东京中银胶囊大厦: "Nakagin Capsule Tower Tokyo", 广州东山口: "Dongshankou Guangzhou", 超级植物公司: "Superplants",
  "Blue Bottle咖啡门店": "Blue Bottle Coffee", "ID PARK歌林公园": "ID PARK", 松江印象城: "Songjiang InCity",
  "城市有意思 City is Fun": "City is Fun", 深圳前海世茂大厦: "Qianhai Shimao Tower Shenzhen",
  无锡和畅睦邻中心: "Hechang Neighbourhood Centre Wuxi", 丸露营: "Wan Camping", 阳朔益田西街: "Yitian West Street Yangshuo",
  前滩太古里: "Taikoo Li Qiantan", 上海现所: "Xiansuo Shanghai", 巴黎莎玛丽丹百货: "La Samaritaine Paris",
  如咖啡: "Home Inns Cafe", "Google、Nike线下门店": "Google Nike stores", "Westfield London（White City）": "Westfield London White City",
  深圳领展中心城: "Link CentralWalk Shenzhen", 赣州畔奢居高端度假酒店: "The Passage Ganzhou resort",
  北京西单更新场: "Xidan The New Beijing", "深圳万象城、深圳湾万象城": "Shenzhen MixC Shenzhen Bay MixC",
  "恒基·旭辉天地": "The Roof Shanghai", 深圳文和友: "Wenheyou Shenzhen", 武汉汉口K11: "Hankou K11 Wuhan",
  深圳世茂深港国际中心: "Shimao Shenzhen Hong Kong International Centre", 长春这有山: "The Hill Changchun",
  深圳深业上城: "UpperHills Shenzhen", "2020元气城事奖": "2020 City Vitality Awards",
  徐州千禧城体验展示中心: "Millennium City Xuzhou Showroom", 诚品生活深圳: "Eslite Spectrum Shenzhen",
  "赣州畔奢居（The Passage）": "The Passage Ganzhou", 泡泡玛特: "Pop Mart", 广州六运小区: "Liuyun Guangzhou",
  香港PMQ元创方: "PMQ Hong Kong", 杭州天目里: "OOEli Hangzhou", 西丽宝能环球汇: "Xili Baoneng Global Mall",
  苏州淮海街: "Huaihai Street Suzhou", 南翔印象城MEGA: "Nanxiang InCity MEGA", 深圳南头古城: "Nantou Ancient City Shenzhen",
  常州新世纪商城: "New Century Department Store Changzhou", 深圳红山6979: "Hongshan 6979 Shenzhen",
  绍兴店口镇: "Diankou Shaoxing", "新加坡福南Mall（Funan）": "Funan Mall Singapore", "2020麓客城市创想礼": "2020 Luxelakes Urban Ideas Festival",
  超级文和友: "Super Wenheyou", 端木良锦: "Duanmu", "腾讯总部、Facebook总部": "Tencent Facebook headquarters",
  香港保育中环: "Conserving Central Hong Kong", 马德里圣安东市场: "San Anton Market Madrid",
  "石上纯也：自由建筑展": "Junya Ishigami Freeing Architecture", 千禧城艺术中心: "Millennium City Art Centre",
  "巴塞罗那Las Arenas": "Las Arenas Barcelona", 来福士: "Raffles City", 上海愚园路: "Yuyuan Road Shanghai",
  "马德洛水岸码头（Puerto Madero）": "Puerto Madero", 武汉古田片区: "Gutian Wuhan", 澳洲拜伦公寓: "Byron Apartments Australia",
  德芭与彩虹千禧城书店: "Deba and Rainbow Bookshop Millennium City", "武汉千禧城·匠心星球": "Craft Planet Millennium City Wuhan",
  TOTO淡路海风酒店: "TOTO Seawind Awaji", "涩谷之光（Shibuya Hikarie）": "Shibuya Hikarie",
  武汉千禧城高乐雅咖啡: "Gloria Jean’s Coffees Millennium City Wuhan", 武汉千禧城: "Millennium City Wuhan",
};
