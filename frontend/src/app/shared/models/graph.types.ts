export interface StpaNode {
  id: string;
  type: StpaNodeType;
  x: number;
  y: number;
  label: string;
}

export interface StpaEdge {
  id: string;
  source: string;
  target: string;
  type: StpaEdgeType;
}

export enum StpaNodeType {
  CONTROLLER = 'controller',
  CONTROLLED_PROCESS = 'controlled_process',
  SENSOR = 'sensor',
  ACTUATOR = 'actuator'
}

export enum StpaEdgeType {
  CONTROL_ACTION = 'control_action',
  FEEDBACK = 'feedback'
}

export interface StpaGraph {
  nodes: StpaNode[];
  edges: StpaEdge[];
} 