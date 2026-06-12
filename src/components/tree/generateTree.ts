import * as THREE from "three";
import type { BranchData, TreeNodeData, TreeConfig } from "@/types/tree";

// ── 简单伪随机（可重现） ──
function mulberry32(seed: number) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ── 颜色调色板（PRD 色板 + 高度映射） ──
const PALETTE = {
  gold: new THREE.Color("#f6d88f"),
  purple: new THREE.Color("#8d7cff"),
  iceBlue: new THREE.Color("#8fd7ff"),
  aqua: new THREE.Color("#56f0d6"),
  white: new THREE.Color("#ffffff"),
};

/** 根据高度比例获取分支颜色：根部暖金 → 中部紫 → 顶端冷蓝 */
function colorForHeight(t: number): THREE.Color {
  if (t < 0.25) {
    // 根部 → 暖金
    return PALETTE.gold.clone().lerp(PALETTE.purple, t / 0.25);
  } else if (t < 0.55) {
    // 中下 → 紫
    const pt = (t - 0.25) / 0.3;
    return PALETTE.purple.clone().lerp(PALETTE.iceBlue, pt);
  } else {
    // 上端 → 冷蓝 / 青绿
    const pt = (t - 0.55) / 0.45;
    return PALETTE.iceBlue.clone().lerp(PALETTE.aqua, pt * 0.5);
  }
}

/** 节点颜色（从调色板随机，但偏高度映射） */
function nodeColorForHeight(t: number, rng: () => number): string {
  const colors = ["#8fd7ff", "#56f0d6", "#8d7cff", "#ffffff"];
  const idx = Math.floor(rng() * colors.length);
  const c = new THREE.Color(colors[idx]);
  // 根部混入金
  if (t < 0.3) {
    c.lerp(PALETTE.gold, (0.3 - t) / 0.3);
  }
  return "#" + c.getHexString();
}

/** 标签描述池 */
const LIFE_TITLES = [
  "冰岛｜地质学家",
  "东京｜动画师",
  "新疆｜牧民",
  "上海｜审计",
  "杭州｜设计师",
  "三亚｜摄影师",
  "成都｜咖啡师",
  "柏林｜声音设计师",
];
const LIFE_DESCS = [
  "每年有几个月住在无人区，和火山、冰川做邻居。",
  "白天画分镜，深夜在便利店门口看城市发光。",
  "清晨赶着羊群穿过山谷，晚上听风从帐篷边经过。",
  "一年有四个月在出差，常常在陌生城市醒来。",
  "喜欢在湖边散步，把日常里的光影收进草稿本。",
  "每天追着海面上的光，等一场刚刚好的日落。",
  "把一间小店开到巷子深处，记住很多人的口味。",
  "收集地铁、雨声和旧楼梯的回音，做成电影里的风。",
];
const WISH_TITLES = [
  "去新疆看一次星空",
  "学会潜水",
  "开一家很小的咖啡店",
  "去冰岛看一次极光",
  "学会做一道拿手菜",
  "一个人坐长途火车",
  "在草原露营一晚",
  "拍一张真正喜欢的照片",
];
const WISH_CODES = [
  "IWT-AURORA-027",
  "IWT-WAVE-233",
  "IWT-SKY-118",
  "IWT-LIGHT-041",
  "IWT-FIRE-306",
  "IWT-RAIL-512",
  "IWT-FIELD-089",
  "IWT-LENS-764",
];

/** 递归生成一分枝 */
function generateBranch(
  startPos: THREE.Vector3,
  direction: THREE.Vector3,
  level: number,
  config: TreeConfig,
  rng: () => number,
  parentHeight: number,
  branchIndex: number,
  asymmetryBias: number = 0, // -1 ~ 1：偏向一侧生长
): BranchData {
  const { trunkHeight, maxLevel, spread, levelScale, nodeCountPerBranch } = config;

  // ── 长度（大幅增加随机性）──
  const lengthScale = level === 0 ? 1 : levelScale;
  // 橡树特征：树干粗短，树冠开阔
  const baseLen = trunkHeight * lengthScale * (0.38 - level * 0.055);
  // 长度随机范围扩大到 ±40%
  const len = Math.max(0.25, baseLen * (0.6 + rng() * 0.8));

  // ── 终点（加入不对称偏移）──
  const endPos = startPos.clone().add(direction.clone().multiplyScalar(len));

  // 随机横向偏移 → 自然弯曲
  const lateralStr = spread * (0.12 + level * 0.1);
  // 不对称偏置：让树偏向一侧生长
  const asymOffset = asymmetryBias * spread * 0.25 * (1 - level * 0.15);
  endPos.x += (rng() - 0.5) * lateralStr + asymOffset;
  endPos.z += (rng() - 0.5) * lateralStr + (rng() - 0.5) * asymmetryBias * 0.3;

  // 垂枝效果：高层级枝条略微下垂
  if (level >= 2) {
    const droop = (level - 1) * 0.06 * (0.3 + rng() * 0.7);
    endPos.y -= Math.abs(endPos.x - startPos.x) * droop;
    endPos.y -= Math.abs(endPos.z - startPos.z) * droop * 0.5;
  }

  // ── CatmullRom 曲线控制点（4 点，增加中段弯曲幅度）──
  const mid1T = 0.25 + rng() * 0.1;
  const mid2T = 0.55 + rng() * 0.15;
  const mid1 = startPos.clone().lerp(endPos, mid1T);
  const mid2 = startPos.clone().lerp(endPos, mid2T);

  // 中段加入大幅弯曲（橡树特征：枝干扭曲）
  const bendStr = lateralStr * (0.4 + rng() * 0.6);
  mid1.x += (rng() - 0.5) * bendStr;
  mid1.z += (rng() - 0.5) * bendStr;
  mid2.x += (rng() - 0.5) * bendStr * 0.6;
  mid2.z += (rng() - 0.5) * bendStr * 0.6;

  const points = [startPos.clone(), mid1, mid2, endPos.clone()];
  const curve = new THREE.CatmullRomCurve3(points);

  // ── 半径（橡树特征：靠近树干处较粗，末端快速变细）──
  const radiusScale = level === 0 ? 1 : Math.max(0.3, levelScale * (1.2 - level * 0.12));
  const startRadius = Math.max(0.008, config.trunkRadius * Math.pow(radiusScale, level) * (0.7 + rng() * 0.6));
  const endRadius = startRadius * (0.25 + rng() * 0.25);

  // ── 高度 t（用于颜色映射） ──
  const yMin = -1;
  const yMax = trunkHeight + 0.5;
  const heightT = Math.max(0, Math.min(1, (endPos.y - yMin) / (yMax - yMin)));
  const color = colorForHeight(heightT);

  // ── 节点（分布在枝干中后段） ──
  const [nodeMin, nodeMax] = nodeCountPerBranch;
  const nodeCount = level === 0 ? 0 : nodeMin + Math.floor(rng() * (nodeMax - nodeMin + 1));
  const nodes: TreeNodeData[] = [];

  for (let i = 0; i < nodeCount; i++) {
    const t = 0.35 + rng() * 0.55; // 偏后段
    const pos = curve.getPoint(t);
    const isLife = rng() > 0.5;
    const titleIdx = Math.floor(rng() * LIFE_TITLES.length);

    nodes.push({
      id: `node-${level}-${branchIndex}-${i}`,
      type: isLife ? "life" : "wish",
      position: pos,
      curveT: t,
      branchId: `branch-${level}-${branchIndex}`,
      title: isLife ? LIFE_TITLES[titleIdx] : WISH_TITLES[titleIdx],
      subtitle: isLife ? LIFE_DESCS[titleIdx] : LIFE_TITLES[titleIdx],
      note: isLife ? "来自平行世界的 TA" : "穿越未来的愿望",
      code: isLife ? undefined : WISH_CODES[titleIdx],
      color: nodeColorForHeight(t, rng),
    });
  }

  // ── 递归子分枝（橡树特征：不规则分叉）──
  const children: BranchData[] = [];
  if (level < maxLevel) {
    // 子分枝数量随层级递减，且随机波动
    const baseCount = level === 0 ? 3 : level === 1 ? 3 : level === 2 ? 2 : 1;
    const extra = Math.floor(rng() * (level === 0 ? 2 : 2));
    const childCount = baseCount + extra;
    const maxChildren = level === 0 ? 5 : level === 1 ? 4 : 3;
    const count = Math.min(childCount, maxChildren);

    // 橡树特征：枝条在同一水平面上360°展开，但有些方向占优势
    const dominantAngle = rng() * Math.PI * 2; // 优势生长方向

    for (let i = 0; i < count; i++) {
      // 不均匀分布：在优势方向聚集更多枝条
      const angleOffset = (rng() - 0.5) * 0.8;
      const angle = (i / count) * Math.PI * 2 + angleOffset;
      // 部分枝条偏向优势方向
      const finalAngle = rng() > 0.4
        ? angle
        : dominantAngle + (rng() - 0.5) * 1.2;

      // 向上角度：一级分支较平展，次级逐渐上扬再下垂
      let upwardAngle: number;
      if (level === 0) {
        // 主干顶部→主分枝：开阔展开
        upwardAngle = 0.25 + rng() * 0.35;
      } else if (level === 1) {
        // 主分枝→次级：中等角度
        upwardAngle = 0.3 + rng() * 0.45;
      } else if (level === 2) {
        // 次级→细枝：可上扬也可下垂
        upwardAngle = rng() > 0.5 ? 0.15 + rng() * 0.3 : 0.5 + rng() * 0.4;
      } else {
        // 末端：多向上展开
        upwardAngle = 0.3 + rng() * 0.5;
      }

      const childDir = new THREE.Vector3(
        Math.sin(finalAngle) * Math.sin(upwardAngle),
        Math.cos(upwardAngle),
        Math.cos(finalAngle) * Math.sin(upwardAngle),
      ).normalize();

      // 不对称传递：每个子分枝继承轻微偏置
      const childAsym = asymmetryBias * 0.4 + (rng() - 0.5) * 0.3;

      const child = generateBranch(
        endPos,
        childDir,
        level + 1,
        {
          ...config,
          trunkHeight: trunkHeight * 0.72,
          spread: spread * (level === 0 ? 0.6 : 0.55),
          trunkRadius: config.trunkRadius * 0.5,
        },
        rng,
        heightT,
        branchIndex * 10 + i,
        childAsym,
      );
      children.push(child);
    }
  }

  return {
    id: `branch-${level}-${branchIndex}`,
    level,
    curve,
    startRadius,
    endRadius,
    color,
    startPos: startPos.clone(),
    endPos: endPos.clone(),
    children,
    nodes,
  };
}

/** 生成完整的愿望树结构 */
export function generateTree(config?: Partial<TreeConfig>): BranchData {
  const cfg: TreeConfig = {
    seed: config?.seed ?? 42,
    trunkHeight: config?.trunkHeight ?? 7,
    trunkRadius: config?.trunkRadius ?? 0.1,
    maxLevel: config?.maxLevel ?? 3,
    spread: config?.spread ?? 1.8,
    branchFactor: config?.branchFactor ?? 0.65,
    levelScale: config?.levelScale ?? 0.55,
    nodeCountPerBranch: config?.nodeCountPerBranch ?? [1, 3],
  };

  const rng = mulberry32(cfg.seed);

  const root = generateBranch(
    new THREE.Vector3(0, -1, 0),
    new THREE.Vector3(0, 1, 0),
    0,
    cfg,
    rng,
    0,
    0,
    (rng() - 0.5) * 0.6, // 初始不对称偏置
  );

  return root;
}

/** 展平整棵树的所有分枝 */
export function flattenTree(branch: BranchData): BranchData[] {
  const result: BranchData[] = [];
  const walk = (b: BranchData) => {
    result.push(b);
    for (const child of b.children) {
      walk(child);
    }
  };
  walk(branch);
  return result;
}

/** 展平所有节点 */
export function flattenNodes(branch: BranchData): TreeNodeData[] {
  return flattenTree(branch).flatMap((b) => b.nodes);
}
