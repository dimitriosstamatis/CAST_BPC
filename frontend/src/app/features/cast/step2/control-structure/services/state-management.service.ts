import { isPlatformBrowser } from '@angular/common';
import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { Store } from '@ngrx/store';
import { BehaviorSubject, combineLatest, EMPTY } from 'rxjs';
import { catchError, debounceTime, first, takeUntil, tap } from 'rxjs/operators';
import * as ControlStructureActions from '../store/control-structure.actions';
import * as ControlStructureSelectors from '../store/control-structure.selectors';
import { Link } from '../store/control-structure.state';
import { ExtendedNode } from '../types/control-structure.types';
import { CastControlStructureBackendService, CastControlStructureState } from './cast-control-structure-backend.service';
import { UndoRedoService } from './undo-redo.service';

@Injectable({
    providedIn: 'root',
})
export class StateManagementService {
    private readonly STORAGE_KEY = 'controlStructureState';
    private destroy$ = new BehaviorSubject<void>(void 0);
    private isManualSave = false;
    private currentProjectId: number | null = null;

    constructor(
        private store: Store,
        private controlStructureBackendService: CastControlStructureBackendService,
        private undoRedoService: UndoRedoService,
        @Inject(PLATFORM_ID) private platformId: Object,
    ) {
        if (this.isBrowser()) {
            this.setupAutoSave();
        }
    }

    /**
     * Initialize state management - restore state and setup auto-save
     */
    initialize(): void {
        this.restoreStateFromBackend();
    }

    /**
     * Setup automatic state saving with debouncing
     */
    private setupAutoSave(): void {
        const nodes$ = this.store.select(ControlStructureSelectors.selectAllNodes);
        const links$ = this.store.select(ControlStructureSelectors.selectLinks);
        const showGrid$ = this.store.select(ControlStructureSelectors.selectShowGrid);
        const deletedNodeIds$ = this.store.select(ControlStructureSelectors.selectDeletedNodeIds);
        const deletedLinkIds$ = this.store.select(ControlStructureSelectors.selectDeletedLinkIds);

        combineLatest([nodes$, links$, showGrid$, deletedNodeIds$, deletedLinkIds$])
            .pipe(
                takeUntil(this.destroy$),
                debounceTime(1000), // Debounce to reduce backend calls
            )
            .subscribe(
                ([nodes, links, showGrid, deletedNodeIds, deletedLinkIds]: [
                    ExtendedNode[],
                    Link[],
                    boolean,
                    string[],
                    string[],
                ]) => {
                    this.saveStateToBackend(nodes, links, showGrid, deletedNodeIds, deletedLinkIds);
                },
            );
    }

    /**
     * Save current state to backend
     */
    private saveStateToBackend(
        nodes: ExtendedNode[],
        links: Link[],
        showGrid: boolean,
        deletedNodeIds: string[] = [],
        deletedLinkIds: string[] = [],
    ): void {
        if (this.currentProjectId === null) {
            if (this.isManualSave) {
                this.isManualSave = false;
            }
            return;
        }

        const state: CastControlStructureState = {
            nodes,
            links,
            showGrid,
            deletedNodeIds,
            deletedLinkIds,
            lastSaved: new Date().toISOString(),
        };

        const controlStructureOperation = this.controlStructureBackendService.createOrUpdate(
            this.currentProjectId,
            state,
        );

        controlStructureOperation
            .pipe(
                tap((result) => {
                    if (this.isManualSave) {
                        this.store.dispatch(
                            ControlStructureActions.showToast({
                                message: 'Diagram saved successfully',
                                toastType: 'success',
                            }),
                        );
                        this.isManualSave = false;
                    }
                }),
                catchError((error) => {
                    console.error('Error saving diagram state to backend:', error);

                    if (this.isManualSave) {
                        this.store.dispatch(
                            ControlStructureActions.showToast({
                                message: 'Error saving diagram',
                                toastType: 'error',
                            }),
                        );
                        this.isManualSave = false;
                    }

                    // Fallback to localStorage on error
                    this.saveStateToLocalStorage(nodes, links, showGrid);
                    return EMPTY;
                }),
            )
            .subscribe();
    }

    /**
     * Restore state from backend
     */
    private restoreStateFromBackend(): void {
        if (this.currentProjectId === null) {
            return;
        }
        const projectId = this.currentProjectId;

        this.controlStructureBackendService
            .getByProject(projectId)
            .pipe(
                catchError((error) => {
                    console.error('Error loading diagram state from backend:', error);
                    // Fallback to localStorage on error
                    this.restoreStateFromLocalStorage();
                    return EMPTY;
                }),
            )
            .subscribe((result) => {
                if (result) {
                    const state = result.data as any;

                    if (state.nodes && Array.isArray(state.nodes)) {
                        this.store.dispatch(
                            ControlStructureActions.loadControlStructureSuccess({
                                nodes: state.nodes,
                                links: Array.isArray(state.links) ? state.links : [],
                            }),
                        );
                    } else {
                        this.store.dispatch(
                            ControlStructureActions.loadControlStructure({ projectId }),
                        );
                    }

                    // Restore grid visibility
                    if (typeof state.showGrid === 'boolean' && !state.showGrid) {
                        this.store.dispatch(ControlStructureActions.toggleGrid());
                    }
                } else {
                    // No control structure found, start fresh
                    this.store.dispatch(
                        ControlStructureActions.loadControlStructure({ projectId }),
                    );
                }
            });
    }

    /**
     * Manually save state immediately
     */
    saveManually(showSuccessMessage: boolean = false): void {
        if (this.currentProjectId === null) {
            this.isManualSave = false;
            return;
        }

        this.isManualSave = showSuccessMessage;

        // Get current state and save immediately
        combineLatest([
            this.store.select(ControlStructureSelectors.selectAllNodes).pipe(first()),
            this.store.select(ControlStructureSelectors.selectLinks).pipe(first()),
            this.store.select(ControlStructureSelectors.selectShowGrid).pipe(first()),
            this.store.select(ControlStructureSelectors.selectDeletedNodeIds).pipe(first()),
            this.store.select(ControlStructureSelectors.selectDeletedLinkIds).pipe(first()),
        ]).subscribe(([nodes, links, showGrid, deletedNodeIds, deletedLinkIds]) => {
            this.saveStateToBackend(nodes, links, showGrid, deletedNodeIds, deletedLinkIds);
        });
    }

    /**
     * Refresh state from backend without notifications
     */
    refreshStateFromLocalStorage(): void {
        this.restoreStateFromBackend();
    }

    /**
     * Set current project ID
     */
    setCurrentProject(projectId: number): void {
        this.currentProjectId = projectId;

        // Set the current project in the undo/redo service
        this.undoRedoService.setCurrentProject(projectId);

        this.restoreStateFromBackend();
    }

    /**
     * Clear all data
     */
    /**
     * Clear all data
     */
    clearAll(): void {
        this.store.dispatch(ControlStructureActions.clearAll());
        this.store.dispatch(
            ControlStructureActions.showToast({
                message: 'All nodes and connections cleared',
                toastType: 'info',
            }),
        );

        // Save empty state
        setTimeout(() => this.saveManually(), 100);
    }

    /**
     * Handle keyboard shortcuts
     */
    handleKeyboardShortcuts(event: KeyboardEvent): boolean {
        // Check for Cmd+S (Mac) or Ctrl+S (Windows/Linux)
        if ((event.metaKey || event.ctrlKey) && event.key === 's') {
            event.preventDefault();

            // Show save success message only for Cmd+S
            this.saveManually(true);
            return true;
        }

        return false;
    }

    /**
     * Fallback methods for localStorage (in case of backend errors)
     */
    private saveStateToLocalStorage(nodes: ExtendedNode[], links: Link[], showGrid: boolean): void {
        if (!this.isBrowser()) return;

        const state = {
            nodes,
            links,
            showGrid,
            lastSaved: new Date().toISOString(),
        };

        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(state));
        } catch (error) {
            console.error('Error saving diagram state to localStorage:', error);
        }
    }

    private restoreStateFromLocalStorage(): void {
        if (!this.isBrowser()) return;
        if (this.currentProjectId === null) return;
        const projectId = this.currentProjectId;

        try {
            const savedState = localStorage.getItem(this.STORAGE_KEY);
            if (!savedState) {
                this.store.dispatch(ControlStructureActions.loadControlStructure({ projectId }));
                return;
            }

            const state = JSON.parse(savedState);

            if (state.nodes && Array.isArray(state.nodes)) {
                this.store.dispatch(
                    ControlStructureActions.loadControlStructureSuccess({
                        nodes: state.nodes,
                        links: Array.isArray(state.links) ? state.links : [],
                    }),
                );
            } else {
                this.store.dispatch(ControlStructureActions.loadControlStructure({ projectId }));
            }

            // Restore grid visibility
            if (typeof state.showGrid === 'boolean' && !state.showGrid) {
                this.store.dispatch(ControlStructureActions.toggleGrid());
            }
        } catch (error) {
            console.error('Error restoring diagram state from localStorage:', error);
            this.store.dispatch(ControlStructureActions.loadControlStructure({ projectId }));
        }
    }

    private isBrowser(): boolean {
        return isPlatformBrowser(this.platformId);
    }

    destroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }
}
