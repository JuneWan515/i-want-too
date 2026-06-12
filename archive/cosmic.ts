export type CosmicNodeType = "life" | "wish";

export type CosmicNode = {
  id: string;
  type: CosmicNodeType;
  title: string;
  subtitle: string;
  note: string;
  code?: string;
  position: [number, number, number];
  color: string;
};
