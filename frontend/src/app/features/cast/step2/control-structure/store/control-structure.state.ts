// Import from types if possible, or duplicate definition correctly
import { ProcessVariableType } from '../types/control-structure.types';

export interface ProcessVariable {
    name: string;
    description: string;
    type: ProcessVariableType;
    possibleValues?: string[];
    possibleRanges?: { min: number; max: number }[];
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

export interface ConnectionPoint {
    x: number;
    y: number;
    position: 'top' | 'right' | 'bottom' | 'left';
    index?: number; // Optional index for multiple connection points on the same side
}

export interface Link {
    id: string;
    label?: string;
    source: string | ExtendedNode;
    target: string | ExtendedNode;
    sourcePoint?: ConnectionPoint;
    targetPoint?: ConnectionPoint;
    type: 'control' | 'feedback';
    route?: { x: number; y: number }[]; // Custom routing points for edge paths
    bendPoints?: { x: number; y: number; index: number }[]; // Bend points for user modifications
    wasUpdated?: boolean;
}

export interface ControlStructureState {
    nodes: ExtendedNode[];
    links: Link[];
    deletedNodeIds: string[];
    deletedLinkIds: string[];
    loading: boolean;
    error: string | null;
    showNodeModal: boolean;
    showLabelModal: boolean;
    showToast: boolean;
    toastMessage: string;
    toastType: 'success' | 'error' | 'info';
    selectedSourceNode: ExtendedNode | null;
    selectedTargetNode: ExtendedNode | null;
    selectedConnectionType: 'control' | 'feedback' | null;
    showGrid: boolean;
}

export const initialState: ControlStructureState = {
    nodes: [],
    links: [],
    deletedNodeIds: [],
    deletedLinkIds: [],
    loading: false,
    error: null,
    showNodeModal: false,
    showLabelModal: false,
    showToast: false,
    toastMessage: '',
    toastType: 'info',
    selectedSourceNode: null,
    selectedTargetNode: null,
    selectedConnectionType: 'control',
    showGrid: true,
};
