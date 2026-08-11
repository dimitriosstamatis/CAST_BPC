import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ControlStructureState, ExtendedNode } from './control-structure.state';

export const selectControlStructureState = createFeatureSelector<ControlStructureState>('controlStructure');

export const selectAllNodes = createSelector(
    selectControlStructureState,
    (state: ControlStructureState): ExtendedNode[] => state.nodes,
);

export const selectLinks = createSelector(selectControlStructureState, (state) => state.links);

export const selectLoading = createSelector(selectControlStructureState, (state) => state.loading);

export const selectError = createSelector(selectControlStructureState, (state) => state.error);

export const selectSelectedSourceNode = createSelector(
    selectControlStructureState,
    (state) => state.selectedSourceNode,
);

export const selectSelectedTargetNode = createSelector(
    selectControlStructureState,
    (state) => state.selectedTargetNode,
);

export const selectSelectedConnectionType = createSelector(
    selectControlStructureState,
    (state) => state.selectedConnectionType,
);

export const selectShowNodeModal = createSelector(selectControlStructureState, (state) => state.showNodeModal);

export const selectShowLabelModal = createSelector(selectControlStructureState, (state) => state.showLabelModal);

export const selectShowToast = createSelector(selectControlStructureState, (state) => state.showToast);

export const selectToastMessage = createSelector(selectControlStructureState, (state) => state.toastMessage);

export const selectToastType = createSelector(selectControlStructureState, (state) => state.toastType);

export const selectShowGrid = createSelector(selectControlStructureState, (state) => state.showGrid);

export const selectDeletedNodeIds = createSelector(selectControlStructureState, (state) => state.deletedNodeIds);

export const selectDeletedLinkIds = createSelector(selectControlStructureState, (state) => state.deletedLinkIds);
