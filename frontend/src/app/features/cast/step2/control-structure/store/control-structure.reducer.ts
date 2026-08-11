import { createReducer, on, Action } from '@ngrx/store';
import { ControlStructureState, ExtendedNode, initialState } from './control-structure.state';
import * as ControlStructureActions from './control-structure.actions';
import { ControlStructureUtils } from '../utils/control-structure.utils';

export const controlStructureReducer = createReducer(
    initialState,

    on(ControlStructureActions.loadControlStructure, state => ({
        ...state,
        loading: true
    })),

    on(ControlStructureActions.loadControlStructureSuccess, (state, { nodes, links }) => ({
        ...state,
        nodes,
        links,
        loading: false,
        error: null
    })),

    on(ControlStructureActions.loadControlStructureFailure, (state, { error }) => ({
        ...state,
        loading: false,
        error
    })),

    on(ControlStructureActions.addNode, (state, { node }) => (
        {
            ...state,
            nodes: [...state.nodes, { ...node, wasUpdated: true }],
        })),

    on(ControlStructureActions.updateNodePosition, (state, { id, x, y }) => ({
        ...state,
        nodes: state.nodes.map(node =>
            node.id === id ? { ...node, x, y, wasUpdated: true } : node
        )
    })),

    on(ControlStructureActions.updateNodeDimensions, (state, { id, width, height }) => ({
        ...state,
        nodes: state.nodes.map(node =>
            node.id === id ? { ...node, width, height, wasUpdated: true } : node
        )
    })),

    on(ControlStructureActions.toggleNodeCollapse, (state, { id }) => ({
        ...state,
        nodes: state.nodes.map(node => {
            if (node.id === id) {
                // Default to true (collapsed) if undefined, then toggle
                const currentCollapsed = node.collapsed !== false; // Default to true (collapsed)
                return { ...node, collapsed: !currentCollapsed, wasUpdated: true };
            }
            return node;
        })
    })),

    on(ControlStructureActions.updateNodeStyle, (state, { id, style }) => ({
        ...state,
        nodes: state.nodes.map(node => {
            if (node.id === id) {
                // Get current style or default style for the node type
                const currentStyle = node.style || ControlStructureUtils.getDefaultStyleForType(node.type);

                // Filter out undefined values from the partial style
                const definedStyleChanges = Object.fromEntries(
                    Object.entries(style).filter(([_, value]) => value !== undefined)
                );

                return {
                    ...node,
                    style: {
                        ...currentStyle,
                        ...definedStyleChanges
                    },
                    wasUpdated: true
                };
            }
            return node;
        })
    })),

    on(ControlStructureActions.updateNode, (state, { id, changes }) => ({
        ...state,
        nodes: state.nodes.map(node =>
            node.id === id ? { ...node, ...changes, wasUpdated: true } : node
        )
    })),

    on(ControlStructureActions.deleteNode, (state, { nodeId }) => ({
        ...state,
        nodes: state.nodes.filter(node => node.id !== nodeId),
        links: state.links.filter(link =>
            link.source !== nodeId && link.target !== nodeId
        ),
        deletedNodeIds: [...state.deletedNodeIds, nodeId]
    })),

    on(ControlStructureActions.addLink, (state, { link }) => ({
        ...state,
        links: [...state.links, { ...link, wasUpdated: true }]
    })),

    on(ControlStructureActions.updateConnectionLabel, (state, { sourceId, targetId, connectionType, label }) => ({
        ...state,
        links: state.links.map(link =>
            link.source === sourceId && link.target === targetId && link.type === connectionType
                ? { ...link, label, wasUpdated: true }
                : link
        )
    })),

    on(ControlStructureActions.deleteLink, (state, { linkId }) => ({
        ...state,
        loading: true
    })),

    on(ControlStructureActions.deleteLinkSuccess, (state, { linkId }) => ({
        ...state,
        links: state.links.filter(link => link.id !== linkId),
        loading: false,
        deletedLinkIds: [...state.deletedLinkIds, linkId],
        error: null
    })),

    on(ControlStructureActions.deleteLinkFailure, (state, { error }) => ({
        ...state,
        loading: false,
        error
    })),

    on(ControlStructureActions.updateLink, (state, { id, changes }) => ({
        ...state,
        links: state.links.map(link =>
            link.id === id ? { ...link, ...changes, wasUpdated: true } : link
        )
    })),

    on(ControlStructureActions.setSelectedSourceNode, (state, { node }) => ({
        ...state,
        selectedSourceNode: node
    })),

    on(ControlStructureActions.setSelectedTargetNode, (state, { node }) => ({
        ...state,
        selectedTargetNode: node
    })),

    on(ControlStructureActions.setConnectionType, (state, { connectionType }) => ({
        ...state,
        selectedConnectionType: connectionType
    })),

    on(ControlStructureActions.toggleNodeModal, (state, { show }) => ({
        ...state,
        showNodeModal: show
    })),

    on(ControlStructureActions.toggleLabelModal, (state, { show }) => ({
        ...state,
        showLabelModal: show
    })),

    on(ControlStructureActions.showToast, (state, { message, toastType }) => ({
        ...state,
        showToast: true,
        toastMessage: message,
        toastType
    })),

    on(ControlStructureActions.hideToast, state => ({
        ...state,
        showToast: false,
        toastMessage: ''
    })),

    on(ControlStructureActions.toggleGrid, state => ({
        ...state,
        showGrid: !state.showGrid
    })),

    on(ControlStructureActions.clearAll, state => ({
        ...state,
        nodes: [],
        links: [],
    })),

    // Edge Editing Reducers
    on(ControlStructureActions.updateEdgeRoute, (state, { edgeId, route }) => ({
        ...state,
        links: state.links.map(link =>
            link.id === edgeId ? { ...link, route, wasUpdated: true } : link
        )
    })),

    on(ControlStructureActions.updateEdgeTarget, (state, { edgeId, newTargetNodeId, newTargetPoint }) => ({
        ...state,
        links: state.links.map(link =>
            link.id === edgeId ? { ...link, target: newTargetNodeId, targetPoint: newTargetPoint, wasUpdated: true } : link
        )
    })),

    on(ControlStructureActions.updateEdgeSource, (state, { edgeId, newSourceNodeId, newSourcePoint }) => ({
        ...state,
        links: state.links.map(link =>
            link.id === edgeId ? { ...link, source: newSourceNodeId, sourcePoint: newSourcePoint, wasUpdated: true } : link
        )
    })),

    on(ControlStructureActions.updateEdgeBendPoints, (state, { edgeId, bendPoints }) => ({
        ...state,
        links: state.links.map(link => {
            if (link.id === edgeId) {
                return {
                    ...link,
                    bendPoints: bendPoints,
                    wasUpdated: true
                };
            }
            return link;
        })
    })),

    // Undo/Redo reducers
    on(ControlStructureActions.restoreState, (state, { nodes, links, showGrid, deletedNodeIds, deletedLinkIds }) => ({
        ...state,
        nodes,
        links,
        showGrid,
        deletedNodeIds,
        deletedLinkIds
    }))
);

export function reducer(state: ControlStructureState = initialState, action: Action): ControlStructureState {
    return controlStructureReducer(state, action);
} 