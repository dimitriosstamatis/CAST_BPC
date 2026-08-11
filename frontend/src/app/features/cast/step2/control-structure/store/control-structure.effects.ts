import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, mergeMap, catchError, delay, withLatestFrom, filter, tap } from 'rxjs/operators';
import * as ControlStructureActions from './control-structure.actions';
import { Inject, PLATFORM_ID } from '@angular/core';
import { Store } from '@ngrx/store';
import { UndoRedoService } from '../services/undo-redo.service';
import { StateManagementService } from '../services/state-management.service';
import * as ControlStructureSelectors from './control-structure.selectors';
import { isPlatformBrowser } from '@angular/common';

@Injectable()
export class ControlStructureEffects {
    // Declare effect properties
    loadControlStructure$;
    addNode$;
    addLink$;
    showToast$;
    deleteNode$;
    deleteLink$;
    confirmDeleteConnection$;
    saveStateToHistory$;
    undo$;
    redo$;
    saveCurrentStateAfterRestore$;
    saveCurrentStateToBackend$;
    handleInitialStateLoad$;

    constructor(
        private actions$: Actions,
        @Inject(PLATFORM_ID) private platformId: Object,
        public store: Store,
        private undoRedoService: UndoRedoService,
        private stateManagementService: StateManagementService,
    ) {
        // Initialize effects in constructor
        this.loadControlStructure$ = createEffect(() =>
            this.actions$.pipe(
                ofType(ControlStructureActions.loadControlStructure),
                mergeMap(({ projectId }) =>
                    of({ nodes: [], links: [] }).pipe(
                        delay(500),
                        map((data) => ControlStructureActions.loadControlStructureSuccess(data)),
                        catchError((error) => of(ControlStructureActions.loadControlStructureFailure({ error }))),
                    ),
                ),
            ),
        );

        this.addNode$ = createEffect(() =>
            this.actions$.pipe(
                ofType(ControlStructureActions.addNode),
                mergeMap(({ node }) =>
                    of(node).pipe(
                        delay(500),
                        map((newNode) => ControlStructureActions.addNodeSuccess({ node: newNode })),
                        catchError((error) => of(ControlStructureActions.addNodeFailure({ error }))),
                    ),
                ),
            ),
        );

        this.addLink$ = createEffect(() =>
            this.actions$.pipe(
                ofType(ControlStructureActions.addLink),
                mergeMap(({ link }) =>
                    of(link).pipe(
                        delay(500),
                        map((newLink) => ControlStructureActions.addLinkSuccess({ link: newLink })),
                        catchError((error) => of(ControlStructureActions.addLinkFailure({ error }))),
                    ),
                ),
            ),
        );

        this.showToast$ = createEffect(() =>
            this.actions$.pipe(
                ofType(ControlStructureActions.showToast),
                delay(3000),
                map(() => ControlStructureActions.hideToast()),
            ),
        );

        // Add delete node effect
        this.deleteNode$ = createEffect(() =>
            this.actions$.pipe(
                ofType(ControlStructureActions.deleteNode),
                mergeMap(({ nodeId }) =>
                    of(nodeId).pipe(
                        delay(100), // Small delay for animation
                        map((id) => ControlStructureActions.deleteNodeSuccess({ nodeId: id })),
                        catchError((error) => of(ControlStructureActions.deleteNodeFailure({ error }))),
                    ),
                ),
            ),
        );

        // Add delete link effect
        this.deleteLink$ = createEffect(() =>
            this.actions$.pipe(
                ofType(ControlStructureActions.deleteLink),
                mergeMap(({ linkId }) =>
                    of(linkId).pipe(
                        // Remove delay to fix connection reappearing issue
                        map((id) => ControlStructureActions.deleteLinkSuccess({ linkId: id })),
                        catchError((error) => of(ControlStructureActions.deleteLinkFailure({ error }))),
                    ),
                ),
            ),
        );

        // Add confirm delete connection effect
        this.confirmDeleteConnection$ = createEffect(() =>
            this.actions$.pipe(
                ofType(ControlStructureActions.confirmDeleteConnection),
                mergeMap(({ linkId }) => [
                    ControlStructureActions.deleteLink({ linkId }),
                    ControlStructureActions.showToast({
                        message: 'Connection deleted successfully',
                        toastType: 'success',
                    }),
                    ControlStructureActions.toggleLabelModal({ show: false }),
                ]),
            ),
        );

        // Save state to history BEFORE actions that modify the structure
        this.saveStateToHistory$ = createEffect(
            () =>
                this.actions$.pipe(
                    ofType(
                        ControlStructureActions.addNode,
                        ControlStructureActions.deleteNode, // Changed from deleteNodeSuccess to deleteNode
                        ControlStructureActions.addLink,
                        ControlStructureActions.deleteLink, // Changed from deleteLinkSuccess to deleteLink
                        ControlStructureActions.updateNodePosition,
                        ControlStructureActions.updateNodeDimensions,
                        ControlStructureActions.updateNode,
                        ControlStructureActions.updateLink,
                        ControlStructureActions.updateEdgeRoute,
                        ControlStructureActions.updateEdgeTarget,
                        ControlStructureActions.updateEdgeSource,
                        ControlStructureActions.toggleGrid,
                        ControlStructureActions.clearAll,
                        ControlStructureActions.saveStateToHistory,
                    ),
                    // No delay needed since we're saving BEFORE the action
                    withLatestFrom(
                        this.store.select(ControlStructureSelectors.selectAllNodes),
                        this.store.select(ControlStructureSelectors.selectLinks),
                        this.store.select(ControlStructureSelectors.selectShowGrid),
                        this.store.select(ControlStructureSelectors.selectDeletedNodeIds),
                        this.store.select(ControlStructureSelectors.selectDeletedLinkIds),
                    ),
                    map(([action, nodes, links, showGrid, deletedNodeIds, deletedLinkIds]) => {
                        // Save current state before the action modifies it
                        // This allows us to undo back to the current state
                        if (
                            nodes.length > 0 ||
                            links.length > 0 ||
                            action.type === '[Control Structure] Save State to History'
                        ) {
                            this.undoRedoService.saveState(nodes, links, showGrid, deletedNodeIds, deletedLinkIds);
                        }
                        return { type: '[Undo/Redo] State Saved' };
                    }),
                ),
            { dispatch: false },
        );

        // Undo effect
        this.undo$ = createEffect(() =>
            this.actions$.pipe(
                ofType(ControlStructureActions.undo),
                map(() => {
                    const previousState = this.undoRedoService.undo();
                    if (previousState) {
                        return ControlStructureActions.restoreState({
                            nodes: previousState.nodes,
                            links: previousState.links,
                            showGrid: previousState.showGrid,
                            deletedNodeIds: previousState.deletedNodeIds,
                            deletedLinkIds: previousState.deletedLinkIds,
                        });
                    } else {
                        return ControlStructureActions.showToast({
                            message: 'Nothing to undo',
                            toastType: 'info',
                        });
                    }
                }),
            ),
        );

        // Redo effect
        this.redo$ = createEffect(() =>
            this.actions$.pipe(
                ofType(ControlStructureActions.redo),
                map(() => {
                    const nextState = this.undoRedoService.redo();
                    if (nextState) {
                        return ControlStructureActions.restoreState({
                            nodes: nextState.nodes,
                            links: nextState.links,
                            showGrid: nextState.showGrid,
                            deletedNodeIds: nextState.deletedNodeIds,
                            deletedLinkIds: nextState.deletedLinkIds,
                        });
                    } else {
                        return ControlStructureActions.showToast({
                            message: 'Nothing to redo',
                            toastType: 'info',
                        });
                    }
                }),
            ),
        );

        // Handle initial state loading
        this.handleInitialStateLoad$ = createEffect(
            () =>
                this.actions$.pipe(
                    ofType(ControlStructureActions.loadControlStructureSuccess),
                    delay(100), // Small delay to ensure state is fully loaded
                    withLatestFrom(
                        this.store.select(ControlStructureSelectors.selectAllNodes),
                        this.store.select(ControlStructureSelectors.selectLinks),
                        this.store.select(ControlStructureSelectors.selectShowGrid),
                        this.store.select(ControlStructureSelectors.selectDeletedNodeIds),
                        this.store.select(ControlStructureSelectors.selectDeletedLinkIds),
                    ),
                    map(([action, nodes, links, showGrid, deletedNodeIds, deletedLinkIds]) => {
                        // Save initial state to history
                        if (nodes.length > 0 || links.length > 0) {
                            this.undoRedoService.saveState(nodes, links, showGrid, deletedNodeIds, deletedLinkIds);
                        }
                        return { type: '[Undo/Redo] Initial State Saved' };
                    }),
                ),
            { dispatch: false },
        );

        // Save current state to backend/localStorage after undo/redo restore
        this.saveCurrentStateAfterRestore$ = createEffect(() =>
            this.actions$.pipe(
                ofType(ControlStructureActions.restoreState),
                delay(100), // Small delay to ensure state is updated
                map(() => ControlStructureActions.saveCurrentStateToBackend()),
            ),
        );

        // Handle saving current state to backend
        this.saveCurrentStateToBackend$ = createEffect(
            () =>
                this.actions$.pipe(
                    ofType(ControlStructureActions.saveCurrentStateToBackend),
                    withLatestFrom(
                        this.store.select(ControlStructureSelectors.selectAllNodes),
                        this.store.select(ControlStructureSelectors.selectLinks),
                        this.store.select(ControlStructureSelectors.selectShowGrid),
                    ),
                    tap(([action, nodes, links, showGrid]) => {
                        // Save the current visible state to backend and localStorage
                        // This ensures that refreshing the page shows the current state, not old state
                        this.stateManagementService.saveManually();
                    }),
                    map(() => ({ type: '[Control Structure] Current State Saved After Restore' })),
                ),
            { dispatch: false },
        );
    }
}
