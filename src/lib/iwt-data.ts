export type CosmicMode = "life" | "wish";
export type DreamBucket = "soon" | "later";

export interface LifeVersionNode {
  id: string;
  type: "life";
  region: string;
  job: string;
  thought: string;
  futureLine: string;
  publishedAt: string;
}

export interface WishNode {
  id: string;
  type: "wish";
  wish: string;
  source: string;
  code: string;
}

export type CosmicNodeData = LifeVersionNode | WishNode;

export interface DreamSeed {
  id: string;
  bucket: DreamBucket;
  wish: string;
  source: string;
  code: string;
}

export interface FruitRecord {
  id: string;
  wish: string;
  completedAt: string;
  rating: number;
  note: string;
}

export const lifeVersions: LifeVersionNode[] = [
  {
    id: "life-iceland-geologist",
    type: "life",
    region: "冰岛",
    job: "地质学家",
    thought: "每年有几个月住在无人区，和火山、冰川做邻居。",
    futureLine: "希望未来的我依然相信，未知比稳定更值得靠近。",
    publishedAt: "2028-03",
  },
  {
    id: "life-tokyo-animator",
    type: "life",
    region: "东京",
    job: "动画师",
    thought: "已经画了十二年动画，仍然会被一秒钟的光影打动。",
    futureLine: "不要忘记最开始喜欢画画的原因。",
    publishedAt: "2027-11",
  },
  {
    id: "life-xinjiang-herder",
    type: "life",
    region: "新疆",
    job: "牧民",
    thought: "清晨赶着羊群穿过山谷，晚上听风从帐篷边经过。",
    futureLine: "愿你一直知道自己从哪里来，也知道想去哪里。",
    publishedAt: "2026-09",
  },
  {
    id: "life-shanghai-auditor",
    type: "life",
    region: "上海",
    job: "审计",
    thought: "一年有四个月在出差，常常在陌生城市醒来。",
    futureLine: "希望五年后的自己仍然保有好奇心。",
    publishedAt: "2026-06",
  },
  {
    id: "life-berlin-sound",
    type: "life",
    region: "柏林",
    job: "声音设计师",
    thought: "收集地铁、雨声和旧楼梯的回音，做成电影里的风。",
    futureLine: "把世界听得更慢一点。",
    publishedAt: "2029-01",
  },
  {
    id: "life-hongkong-ipo",
    type: "life",
    region: "香港",
    job: "IPO经理",
    thought: "终于开始做自己喜欢的项目，也学会了在高压里留一点余地。",
    futureLine: "别只成为能解决问题的人，也要成为会生活的人。",
    publishedAt: "2027-04",
  },
];

export const wishNodes: WishNode[] = [
  {
    id: "wish-aurora",
    type: "wish",
    wish: "去新疆看一次星空",
    source: "上海｜审计",
    code: "IWT-AURORA-027",
  },
  {
    id: "wish-wave",
    type: "wish",
    wish: "学会潜水",
    source: "三亚｜摄影师",
    code: "IWT-WAVE-233",
  },
  {
    id: "wish-cafe",
    type: "wish",
    wish: "开一家很小的咖啡店",
    source: "成都｜咖啡师",
    code: "IWT-BEAN-306",
  },
  {
    id: "wish-iceland",
    type: "wish",
    wish: "去冰岛看一次极光",
    source: "杭州｜设计师",
    code: "IWT-LIGHT-041",
  },
  {
    id: "wish-rail",
    type: "wish",
    wish: "一个人坐长途火车",
    source: "北京｜教师",
    code: "IWT-RAIL-512",
  },
  {
    id: "wish-cook",
    type: "wish",
    wish: "学会做一道拿手菜",
    source: "广州｜程序员",
    code: "IWT-FIRE-118",
  },
];

export const dreamSeeds: DreamSeed[] = [
  {
    id: "seed-wave",
    bucket: "soon",
    wish: "学会潜水",
    source: "三亚｜摄影师",
    code: "IWT-WAVE-233",
  },
  {
    id: "seed-aurora",
    bucket: "later",
    wish: "去新疆看一次星空",
    source: "上海｜审计",
    code: "IWT-AURORA-027",
  },
  {
    id: "seed-cafe",
    bucket: "later",
    wish: "开一家很小的咖啡店",
    source: "成都｜咖啡师",
    code: "IWT-BEAN-306",
  },
];

export const fruitRecords: FruitRecord[] = [
  {
    id: "fruit-rail",
    wish: "一个人坐长途火车",
    completedAt: "2026-05-18",
    rating: 5,
    note: "比想象中安静，也比想象中自由。以后还想再去一次。",
  },
];

export const modeCopy: Record<CosmicMode, { label: string; hint: string }> = {
  life: {
    label: "平行世界",
    hint: "平行世界探索另一个我，穿越未来发现向往的生活，口袋负责装进理想，而暗号负责提醒你——世界上还有人和你怀着相同的念头",
  },
  wish: {
    label: "穿越未来",
    hint: "平行世界探索另一个我，穿越未来发现向往的生活，口袋负责装进理想，而暗号负责提醒你——世界上还有人和你怀着相同的念头",
  },
};
