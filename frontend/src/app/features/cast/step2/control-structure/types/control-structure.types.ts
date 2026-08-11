export enum ProcessVariableType {
    DISCRETE = 'DISCRETE',
    RANGE = 'RANGE',
}

export interface ExtendedNode {
    id: string;
    name: string;
    type: 'controller' | 'process' | 'sensor' | 'actuator';
    projectId: number;
    x?: number;
    y?: number;
    width?: number;
    height?: number;
    processVariables?: ProcessVariable[];
    controlAlgorithm?: string;
    style?: NodeStyle;
    collapsed?: boolean; // Track collapse state for controller nodes
    wasUpdated?: boolean;
}

export interface ProcessVariable {
    name: string;
    description: string;
    type: ProcessVariableType;
    possibleValues?: string[]; // for type == DISCRETE
    possibleRanges?: { min: number; max: number }[]; // for type == RANGE
}

export interface ConnectionPoint {
    x: number;
    y: number;
    position: 'top' | 'right' | 'bottom' | 'left';
    index?: number; // Optional index for multiple connection points on the same side
}

export interface ResizeHandle {
    position: 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';
    cursor: string;
}

export interface DraggedNode {
    node: ExtendedNode;
    connectionPoint: ConnectionPoint;
}

export interface EditingNodeData {
    id: string;
    name: string;
    type: 'controller' | 'process' | 'sensor' | 'actuator';
    processVariables: ProcessVariable[];
    controlAlgorithm?: string;
}

export interface ProcessVariableFormState {
    name: string;
    description: string;
    type: ProcessVariableType;
    possibleValues?: string[];
    possibleRanges?: { min: number; max: number }[];
}

export interface EditingFormData {
    id: string;
    name: string;
    type: 'controller' | 'process' | 'sensor' | 'actuator';
    processVariables: ProcessVariableFormState[];
    controlAlgorithm?: string;
}

export interface EditingConnectionData {
    sourceId: string;
    targetId: string;
    connectionType: string;
    label: string;
}

export interface NodeStyle {
    fillColor: string;
    borderColor: string;
    borderWidth: number;
    borderRadius: number;
    borderStyle: 'solid' | 'dashed' | 'dotted';
    textColor: string;
    fontSize: number;
    fontWeight: 'normal' | 'bold';
    fontStyle: 'normal' | 'italic';
}

export interface SelectionRect {
    x: number;
    y: number;
    width: number;
    height: number;
}

export interface TouchPoint {
    x: number;
    y: number;
}

export interface NodeDimensions {
    width: number;
    height: number;
}

export interface Point {
    x: number;
    y: number;
}

export interface Rectangle {
    left: number;
    right: number;
    top: number;
    bottom: number;
}

export interface D3Elements {
    svg: any;
    container: any;
    nodeElements: any;
    linkElements: any;
    linkLabels: any;
    simulation: any;
    zoom: any;
    dragLine: any;
    selectionRectElement: any;
}

export interface LayerModalData {
    showLayerModal: boolean;
    layerModalNode: ExtendedNode | null;
}
