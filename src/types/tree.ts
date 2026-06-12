import * as THREE from "three";

/** 树的分枝数据 */
export interface BranchData {
  id: string;
  level: number;
  curve: THREE.CatmullRomCurve3;
  startRadius: number;
  endRadius: number;
  color: THREE.Color;
  startPos: THREE.Vector3;
  endPos: THREE.Vector3;
  children: BranchData[];
  nodes: TreeNodeData[];
}

/** 节点数据（星球替代） */
export interface TreeNodeData {
  id: string;
  type: "life" | "wish";
  position: THREE.Vector3;
  /** 曲线参数 t，沿枝干的位置 0-1 */
  curveT: number;
  branchId: string;
  title: string;
  subtitle: string;
  note?: string;
  code?: string;
  color: string;
}

/** 树生成配置 */
export interface TreeConfig {
  seed: number;
  trunkHeight: number;
  trunkRadius: number;
  maxLevel: number;
  spread: number;
  branchFactor: number;
  levelScale: number;
  nodeCountPerBranch: [number, number]; // [min, max]
}
