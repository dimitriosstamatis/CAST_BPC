import { createAction, props } from '@ngrx/store';
import { ExtendedNode, Link, NodeStyle, ProcessVariable } from './control-structure.state';

// Load Control Structure
export const loadControlStructure = createAction(
    '[Control Structure] Load Control Structure',
    props<{ projectId: number }>(),
);

export const loadControlStructureSuccess = createAction(
    '[Control Structure] Load Control Structure Success',
    props<{ nodes: ExtendedNode[]; links: Link[] }>(),
);

export const loadControlStructureFailure = createAction(
    '[Control Structure] Load Control Structure Failure',
    props<{ error: any }>(),
);

// Add Node
export const addNode = createAction('[Control Structure] Add Node', props<{ node: ExtendedNode }>());

export const addNodeSuccess = createAction('[Control Structure] Add Node Success', props<{ node: ExtendedNode }>());

export const addNodeFailure = createAction('[Control Structure] Add Node Failure', props<{ error: any }>());

// Add Link
export const addLink = createAction('[Control Structure] Add Link', props<{ link: Link }>());

export const addLinkSuccess = createAction('[Control Structure] Add Link Success', props<{ link: Link }>());

export const addLinkFailure = createAction('[Control Structure] Add Link Failure', props<{ error: any }>());

// Update Node Position
export const updateNodePosition = createAction(
    '[Control Structure] Update Node Position',
    props<{ id: string; x: number; y: number }>(),
);

// UI Actions
export const setSelectedSourceNode = createAction(
    '[Control Structure] Set Selected Source Node',
    props<{ node: ExtendedNode | null }>(),
);

export const setSelectedTargetNode = createAction(
    '[Control Structure] Set Selected Target Node',
    props<{ node: ExtendedNode | null }>(),
);

export const setConnectionType = createAction(
    '[Control Structure] Set Connection Type',
    props<{ connectionType: 'control' | 'feedback' }>(),
);

export const toggleNodeModal = createAction('[Control Structure] Toggle Node Modal', props<{ show: boolean }>());

export const toggleLabelModal = createAction('[Control Structure] Toggle Label Modal', props<{ show: boolean }>());

export const toggleGrid = createAction('[Control Structure] Toggle Grid');

export const showToast = createAction(
    '[Control Structure] Show Toast',
    props<{ message: string; toastType: 'success' | 'error' | 'info' }>(),
);

export const hideToast = createAction('[Control Structure] Hide Toast');

export const clearAll = createAction('[Control Structure] Clear All');

// Delete Node
export const deleteNode = createAction('[Control Structure] Delete Node', props<{ nodeId: string }>());

export const deleteNodeSuccess = createAction('[Control Structure] Delete Node Success', props<{ nodeId: string }>());

export const deleteNodeFailure = createAction('[Control Structure] Delete Node Failure', props<{ error: any }>());

export const updateNodeName = createAction(
    '[Control Structure] Update Node Name',
    props<{ id: string; name: string }>(),
);

export const updateNode = createAction(
    '[Control Structure] Update Node',
    props<{
        id: string;
        changes: {
            name?: string;
            processVariables?: ProcessVariable[];
            controlAlgorithm?: string;
        };
    }>(),
);

export const updateConnectionLabel = createAction(
    '[Control Structure] Update Connection Label',
    props<{ sourceId: string; targetId: string; connectionType: string; label: string }>(),
);

export const updateNodeDimensions = createAction(
    '[Control Structure] Update Node Dimensions',
    props<{ id: string; width: number; height: number }>(),
);

export const toggleNodeCollapse = createAction('[Control Structure] Toggle Node Collapse', props<{ id: string }>());

export const updateNodeStyle = createAction(
    '[Control Structure] Update Node Style',
    props<{ id: string; style: Partial<NodeStyle> }>(),
);

export const deleteLink = createAction('[Control Structure] Delete Link', props<{ linkId: string }>());

export const deleteLinkSuccess = createAction('[Control Structure] Delete Link Success', props<{ linkId: string }>());

export const deleteLinkFailure = createAction('[Control Structure] Delete Link Failure', props<{ error: any }>());

export const confirmDeleteConnection = createAction(
    '[Control Structure] Confirm Delete Connection',
    props<{ linkId: string }>(),
);

export const addProcessVariable = createAction('[Control Structure] Add Process Variable', props<{ nodeId: string }>());

export const removeProcessVariable = createAction(
    '[Control Structure] Remove Process Variable',
    props<{ nodeId: string; index: number }>(),
);

export const updateProcessVariable = createAction(
    '[Control Structure] Update Process Variable',
    props<{
        nodeId: string;
        index: number;
        variable: { name: string; content: string };
    }>(),
);

export const updateLink = createAction(
    '[Control Structure] Update Link',
    props<{ id: string; changes: Partial<Link> }>(),
);

// Edge Editing Actions
export const updateEdgeRoute = createAction(
    '[Control Structure] Update Edge Route',
    props<{ edgeId: string; route: { x: number; y: number }[] }>(),
);

export const updateEdgeTarget = createAction(
    '[Control Structure] Update Edge Target',
    props<{
        edgeId: string;
        newTargetNodeId: string;
        newTargetPoint: { x: number; y: number; position: 'top' | 'right' | 'bottom' | 'left'; index?: number };
    }>(),
);

export const updateEdgeSource = createAction(
    '[Control Structure] Update Edge Source',
    props<{
        edgeId: string;
        newSourceNodeId: string;
        newSourcePoint: { x: number; y: number; position: 'top' | 'right' | 'bottom' | 'left'; index?: number };
    }>(),
);

export const updateEdgeBendPoints = createAction(
    '[Control Structure] Update Edge Bend Points',
    props<{ edgeId: string; bendPoints: { x: number; y: number; index: number }[] }>(),
);

// Undo/Redo Actions
export const undo = createAction('[Control Structure] Undo');

export const redo = createAction('[Control Structure] Redo');

export const restoreState = createAction(
    '[Control Structure] Restore State',
    props<{
        nodes: ExtendedNode[];
        links: Link[];
        showGrid: boolean;
        deletedNodeIds: string[];
        deletedLinkIds: string[];
    }>(),
);

export const saveStateToHistory = createAction('[Control Structure] Save State to History');

export const saveCurrentStateToBackend = createAction('[Control Structure] Save Current State to Backend');
