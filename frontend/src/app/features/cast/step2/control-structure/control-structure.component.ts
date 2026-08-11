import { AsyncPipe, CommonModule, NgClass, NgIf, isPlatformBrowser } from '@angular/common';
import { AfterViewInit, Component, ElementRef, Inject, OnDestroy, OnInit, PLATFORM_ID, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import * as d3 from 'd3';
import html2canvas from 'html2canvas';
import { BehaviorSubject, Observable, Subject, combineLatest } from 'rxjs';
import { debounceTime, first, map, startWith, takeUntil } from 'rxjs/operators';

// Import our services and types
import { UserProjectsService } from '../../../../shared/services/user-projects.service';
import { D3VisualizationService } from './services/d3-visualization.service';
import { SelectionManagementService } from './services/selection-management.service';
import { StateManagementService } from './services/state-management.service';
import { UndoRedoService } from './services/undo-redo.service';
import {
    ConnectionPoint,
    D3Elements,
    EditingFormData,
    EditingNodeData,
    ProcessVariableFormState,
    ProcessVariableType,
} from './types/control-structure.types';
import { ControlStructureUtils } from './utils/control-structure.utils';

// Import existing components and store
import { ElementPaletteComponent } from '../../../element-palette/element-palette.component';
import { StylePaletteComponent } from '../../../style-palette/style-palette.component';
import { ContextRulesPanelComponent } from './components/context-rules-panel/context-rules-panel.component';
import * as ControlStructureActions from './store/control-structure.actions';
import * as ControlStructureSelectors from './store/control-structure.selectors';
import { ExtendedNode, Link, NodeStyle } from './store/control-structure.state';

import { StepStatusComponent } from '../../step-status/step-status.component';
import { CastStep } from '../../../../shared/models/cast/cast-overview.model';

@Component({
    selector: 'app-control-structure',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ElementPaletteComponent,
        StylePaletteComponent,
        ContextRulesPanelComponent,
        AsyncPipe,
        NgClass,
        NgIf,
        StepStatusComponent,
    ],
    templateUrl: './control-structure.component.html',
    styleUrls: ['./control-structure.component.scss'],
})
export class ControlStructureComponent implements OnInit, AfterViewInit, OnDestroy {
    @ViewChild('graphSvg') svgElement!: ElementRef<SVGElement>;
    @ViewChild('graphContainer') graphContainer!: ElementRef<HTMLDivElement>;

    // Layer modal ViewChild references
    @ViewChild('layerGraphSvg') layerSvgElement!: ElementRef<SVGElement>;
    @ViewChild('layerGraphContainer') layerGraphContainer!: ElementRef<HTMLDivElement>;

    // Observables from store
    nodes$!: Observable<ExtendedNode[]>;
    links$!: Observable<Link[]>;
    loading$!: Observable<boolean>;
    showNodeModal$!: Observable<boolean>;
    showLabelModal$!: Observable<boolean>;
    showToast$!: Observable<boolean>;
    toastMessage$!: Observable<string>;
    toastType$!: Observable<'success' | 'error' | 'info'>;
    selectedSourceNode$!: Observable<ExtendedNode | null>;
    selectedTargetNode$!: Observable<ExtendedNode | null>;
    selectedConnectionType$!: Observable<'control' | 'feedback' | null>;
    showGrid$!: Observable<boolean>;

    // Observables from services
    selectedNodeIds$!: Observable<Set<string>>;
    isSelecting$!: Observable<boolean>;
    selectionRect$!: Observable<any>;

    // D3 elements
    private d3Elements: D3Elements | null = null;

    // Form inputs
    newNodeName = '';
    newNodeType: 'controller' | 'process' | 'sensor' | 'actuator' = 'controller';
    newConnectionLabel = '';
    newConnectionType: 'control' | 'feedback' = 'control';
    isBidirectional = false;

    // Editing state
    editingNodeData: EditingNodeData | null = null;
    editingFormData: EditingFormData | null = null;
    editingLinkId: string | null = null;
    isEditingConnectionLabel = false;

    // Layer modal
    showLayerModal = false;
    layerModalNode: ExtendedNode | null = null;

    // Layer connection state
    private isCreatingLayerConnection = false;
    private pendingLayerSourcePoint: ConnectionPoint | undefined;
    private pendingLayerTargetPoint: ConnectionPoint | undefined;

    // Layer state management
    private layerD3Service: D3VisualizationService | null = null;
    private layerNodes: ExtendedNode[] = [];
    private layerLinks: Link[] = [];
    selectedLayerNodeIds = new Set<string>();

    // Delete confirmation modal state
    showDeleteConfirmationModal = false;
    deleteContext: 'nodes' | 'connection' | 'clear-all' | 'layer-clear-all' | 'layer-nodes' | null = null;
    deleteMessage = '';

    // ViewChild references for focus management
    @ViewChild('editNameInput') editNameInput!: ElementRef<HTMLInputElement>;
    @ViewChild('editConnectionInput') editConnectionInput!: ElementRef<HTMLInputElement>;

    // Cleanup
    private destroy$ = new Subject<void>();

    // Computed observables
    selectedNodesArray$!: Observable<ExtendedNode[]>;
    selectedController$!: Observable<ExtendedNode | null>;

    // Copy/paste functionality
    private copiedNodes: ExtendedNode[] = [];
    private readonly lastClickedController$ = new BehaviorSubject<ExtendedNode | null>(null);

    currentProjectId: number | null = null;
    readonly castStep = CastStep.CONTROL_STRUCTURE;

    constructor(
        private store: Store,
        private stateService: StateManagementService,
        private selectionService: SelectionManagementService,
        private d3Service: D3VisualizationService,
        private undoRedoService: UndoRedoService,
        @Inject(PLATFORM_ID) private platformId: Object,
        private activatedRoute: ActivatedRoute,
        private router: Router,
        private userProjectsService: UserProjectsService,
    ) {
        this.initializeObservables();
    }

    ngOnInit(): void {
        // Get project ID from route and initialize state service
        this.activatedRoute.paramMap.pipe(takeUntil(this.destroy$)).subscribe((paramMap) => {
            const projectId = paramMap.get('projectId');
            if (projectId) {
                const id = parseInt(projectId, 10);
                if (!isNaN(id)) {
                    this.currentProjectId = id;
                    // Check if user has access to this project
                    this.userProjectsService.hasProjectAccess(id).subscribe({
                        next: (hasAccess) => {
                            if (hasAccess) {
                                this.stateService.setCurrentProject(id);
                                this.stateService.initialize();
                            } else {
                                console.warn('User does not have access to project:', id);
                                this.router.navigate(['/step1/system-project']);
                            }
                        },
                        error: (error) => {
                            console.error('Error checking project access:', error);
                            this.router.navigate(['/step1/system-project']);
                        },
                    });
                }
            } else {
                // No project ID in route, redirect to project selection
                console.warn('No project ID in route, redirecting to project selection');
                this.router.navigate(['/step1/system-project']);
            }
        });

        // Don't initialize state service here - wait for access check
        this.setupKeyboardListeners();
    }

    ngAfterViewInit(): void {
        // Only initialize D3 in browser environment
        if (isPlatformBrowser(this.platformId)) {
            this.initializeVisualization();
            this.setupDataSubscriptions();
            this.exposeSnapshotGlobally();

            // Save initial state to history after a longer delay to ensure backend state is loaded
            setTimeout(() => {
                this.store.dispatch(ControlStructureActions.saveStateToHistory());
            }, 2000);
        }
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
        this.stateService.destroy();
        this.d3Service.destroy();
        this.removeKeyboardListeners();
    }

    /**
     * Initialize observables from store and services
     */
    private initializeObservables(): void {
        // Store observables
        this.nodes$ = this.store.select(ControlStructureSelectors.selectAllNodes);
        this.links$ = this.store.select(ControlStructureSelectors.selectLinks);
        this.loading$ = this.store.select(ControlStructureSelectors.selectLoading);
        this.showNodeModal$ = this.store.select(ControlStructureSelectors.selectShowNodeModal);
        this.showLabelModal$ = this.store.select(ControlStructureSelectors.selectShowLabelModal);
        this.showToast$ = this.store.select(ControlStructureSelectors.selectShowToast);
        this.toastMessage$ = this.store.select(ControlStructureSelectors.selectToastMessage);
        this.toastType$ = this.store.select(ControlStructureSelectors.selectToastType);
        this.selectedSourceNode$ = this.store.select(ControlStructureSelectors.selectSelectedSourceNode);
        this.selectedTargetNode$ = this.store.select(ControlStructureSelectors.selectSelectedTargetNode);
        this.selectedConnectionType$ = this.store.select(ControlStructureSelectors.selectSelectedConnectionType);
        this.showGrid$ = this.store.select(ControlStructureSelectors.selectShowGrid);

        // Service observables
        this.selectedNodeIds$ = this.selectionService.getSelectedNodeIds();
        this.isSelecting$ = this.selectionService.getIsSelecting();
        this.selectionRect$ = this.selectionService.getSelectionRect();

        // Computed observables
        this.selectedNodesArray$ = combineLatest([this.selectedNodeIds$, this.nodes$]).pipe(
            map(([selectedIds, nodes]): ExtendedNode[] => {
                if (!nodes || !selectedIds || selectedIds.size === 0) {
                    return [];
                }
                return nodes.filter((node) => selectedIds.has(node.id));
            }),
            startWith([] as ExtendedNode[]),
        );

        this.selectedController$ = combineLatest([this.selectedNodesArray$, this.lastClickedController$]).pipe(
            map(([nodes, lastClicked]) => nodes.find((node) => node.type === 'controller') ?? lastClicked),
        );
    }

    /**
     * Initialize D3 visualization
     */
    private initializeVisualization(): void {
        if (!isPlatformBrowser(this.platformId)) return;

        try {
            const d3Elements = this.d3Service.initializeD3(
                this.svgElement.nativeElement,
                this.graphContainer.nativeElement,
            );

            if (!d3Elements) {
                console.error('Failed to initialize D3 visualization');
                return;
            }

            // Setup event callbacks
            this.d3Service.setEventCallbacks({
                onNodeClick: (event, node) => this.handleNodeClick(event, node),
                onNodeDoubleClick: (event, node) => this.handleNodeDoubleClick(event, node),
                onConnectionStart: (sourceNode, targetNode, sourcePoint, targetPoint) =>
                    this.handleConnectionStart(sourceNode, targetNode, sourcePoint, targetPoint),
                onNodePositionUpdate: (nodeId, x, y) => this.handleNodePositionUpdate(nodeId, x, y),
                onNodeDimensionsUpdate: (nodeId, width, height) =>
                    this.handleNodeDimensionsUpdate(nodeId, width, height),
                onSelectionChange: (selectedIds) => this.handleSelectionChange(selectedIds),
                onLayerModalOpen: (node) => this.openLayerModal(node),
                onConnectionLabelEdit: (link) => this.handleConnectionLabelEdit(link),
                onToggleNodeCollapse: (nodeId) => this.handleToggleNodeCollapse(nodeId),
                onError: (message) => {
                    // Show error toast when invalid connections are attempted
                    this.store.dispatch(
                        ControlStructureActions.showToast({
                            message: message,
                            toastType: 'error',
                        }),
                    );
                },
                // Edge editing callbacks
                onEdgeTargetChange: (edgeId, newTargetNodeId, newTargetPoint) =>
                    this.handleEdgeTargetChange(edgeId, newTargetNodeId, newTargetPoint),
                onEdgeSourceChange: (edgeId, newSourceNodeId, newSourcePoint) =>
                    this.handleEdgeSourceChange(edgeId, newSourceNodeId, newSourcePoint),
                onEdgeRouteChange: (edgeId, newRoute) => this.handleEdgeRouteChange(edgeId, newRoute),
            });

            // Setup keyboard shortcuts
            this.setupKeyboardListeners();
        } catch (error) {
            console.error('Error initializing D3 visualization:', error);
        }
    }

    /**
     * Setup data subscriptions
     */
    private setupDataSubscriptions(): void {
        // Subscribe to nodes and links changes
        combineLatest([this.nodes$, this.links$])
            .pipe(
                takeUntil(this.destroy$),
                debounceTime(16), // ~60fps debouncing
            )
            .subscribe(([nodes, links]) => {
                this.d3Service.updateGraph(nodes, links);
                this.updateSelectionVisualState();
            });

        // Subscribe to selection changes to update visual state
        this.selectedNodeIds$.pipe(takeUntil(this.destroy$)).subscribe(() => {
            this.updateSelectionVisualState();
        });

        // Subscribe to deleteLinkSuccess to reset modal state
        this.links$.pipe(takeUntil(this.destroy$)).subscribe((links) => {
            // Check if we were editing a connection and it was just deleted
            if (this.editingLinkId && this.isEditingConnectionLabel) {
                const linkExists = links.find((link: Link) => link.id === this.editingLinkId);
                if (!linkExists) {
                    // Link was deleted, reset modal state
                    this.editingLinkId = null;
                    this.isEditingConnectionLabel = false;
                    this.newConnectionLabel = '';
                }
            }
        });
    }

    /**
     * Update selection visual state
     */
    private updateSelectionVisualState(): void {
        if (!this.d3Elements) return;
        this.selectionService.updateVisualSelection(this.d3Elements.container);
    }

    /**
     * Setup keyboard event listeners
     */
    private setupKeyboardListeners(): void {
        if (!isPlatformBrowser(this.platformId)) return;
        document.addEventListener('keydown', this.handleKeyboardShortcuts);
    }

    /**
     * Remove keyboard event listeners
     */
    private removeKeyboardListeners(): void {
        if (!isPlatformBrowser(this.platformId)) return;
        document.removeEventListener('keydown', this.handleKeyboardShortcuts);
    }

    /**
     * Handle keyboard shortcuts
     */
    private handleKeyboardShortcuts = (event: KeyboardEvent): void => {
        // Check if user is typing in an input field or textarea
        const target = event.target as HTMLElement;
        const isTypingInInput =
            target &&
            (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.contentEditable === 'true');

        // Handle Escape key to close modals
        if (event.key === 'Escape') {
            // Close modals in priority order, but don't prevent default if typing in input
            // (to allow normal escape behavior like clearing autocomplete, etc.)

            // 1. Close edit connection modal (highest priority)
            if (this.editingLinkId) {
                event.preventDefault();
                this.resetConnectionModal();
                return;
            }

            // 2. Close edit node modal
            if (this.editingFormData) {
                event.preventDefault();
                this.cancelEditing();
                return;
            }

            // 3. Close layer modal
            if (this.showLayerModal) {
                event.preventDefault();
                this.closeLayerModal();
                return;
            }

            // 4. Close delete confirmation modal
            if (this.showDeleteConfirmationModal) {
                event.preventDefault();
                this.cancelDelete();
                return;
            }

            // 5. Close other modals (node creation, label modal)
            this.showNodeModal$.pipe(first()).subscribe((showNodeModal) => {
                if (showNodeModal) {
                    event.preventDefault();
                    this.toggleNodeModal(false);
                    return;
                }
            });

            this.showLabelModal$.pipe(first()).subscribe((showLabelModal) => {
                if (showLabelModal) {
                    event.preventDefault();
                    this.toggleLabelModal(false);
                    return;
                }
            });
        }

        // Handle state management shortcuts
        if (this.stateService.handleKeyboardShortcuts(event)) {
            return;
        }

        // Handle Undo/Redo shortcuts
        if (!isTypingInInput) {
            // Ctrl+Z / Cmd+Z for Undo
            if ((event.ctrlKey || event.metaKey) && event.key === 'z' && !event.shiftKey) {
                event.preventDefault();
                this.undo();
                return;
            }

            // Ctrl+Y / Cmd+Shift+Z for Redo
            if (
                ((event.ctrlKey || event.metaKey) && event.key === 'y') ||
                ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key === 'z')
            ) {
                event.preventDefault();
                this.redo();
                return;
            }

            // Ctrl+C / Cmd+C for Copy
            if ((event.ctrlKey || event.metaKey) && event.key === 'c') {
                event.preventDefault();
                this.copySelectedNodes();
                return;
            }

            // Ctrl+V / Cmd+V for Paste
            if ((event.ctrlKey || event.metaKey) && event.key === 'v') {
                event.preventDefault();
                this.pasteNodes();
                return;
            }
        }

        // Handle Cmd+A / Ctrl+A for select all
        if ((event.metaKey || event.ctrlKey) && event.key === 'a') {
            // Only prevent default if not typing in an input field
            if (!isTypingInInput) {
                event.preventDefault();
                if (!this.editingNodeData) {
                    this.selectAllNodes();
                }
            }
        }

        // Handle Delete key for deleting selected nodes
        if (event.key === 'Delete' || event.key === 'Backspace') {
            // Only prevent default and handle node deletion if:
            // 1. Not typing in an input field
            // 2. Not in editing mode
            if (!isTypingInInput && !this.editingNodeData && !this.editingLinkId) {
                event.preventDefault();
                this.deleteSelectedNodes();
            }
        }
    };

    // =============================================================================
    // PUBLIC METHODS - UI Event Handlers
    // =============================================================================

    /**
     * Select all nodes
     */
    selectAllNodes(): void {
        this.d3Service.selectAllNodes();
    }

    /**
     * Delete selected nodes
     */
    deleteSelectedNodes(): void {
        const selectedIds = this.d3Service.getSelectedNodeIds();
        if (selectedIds.size === 0) return;

        this.openDeleteConfirmation('nodes');
    }

    /**
     * Open delete confirmation modal
     */
    openDeleteConfirmation(
        context: 'nodes' | 'connection' | 'clear-all' | 'layer-clear-all' | 'layer-nodes',
    ): void {
        this.deleteContext = context;
        this.showDeleteConfirmationModal = true;

        if (context === 'nodes') {
            const count = this.d3Service.getSelectedNodeIds().size;
            this.deleteMessage =
                count > 1
                    ? `Are you sure you want to delete these ${count} nodes?`
                    : 'Are you sure you want to delete this node?';
        } else if (context === 'connection') {
            this.deleteMessage = 'Are you sure you want to delete this connection?';
        } else if (context === 'clear-all') {
            this.deleteMessage = 'Are you sure you want to clear all nodes and connections?';
        } else if (context === 'layer-clear-all') {
            this.deleteMessage = 'Are you sure you want to clear all layer elements?';
        } else {
            const count = this.selectedLayerNodeIds.size;
            this.deleteMessage =
                count > 1
                    ? `Are you sure you want to delete ${count} selected layer nodes?`
                    : 'Are you sure you want to delete this selected layer node?';
        }
    }

    /**
     * Confirm deletion
     */
    confirmDelete(): void {
        if (this.deleteContext === 'nodes') {
            const selectedIds = this.d3Service.getSelectedNodeIds();
            if (selectedIds.size === 0) {
                this.cancelDelete();
                return;
            }

            // Convert Set to Array for iteration
            const nodeIds = Array.from(selectedIds);

            // Delete nodes from D3 visualization
            this.d3Service.deleteNodes(nodeIds);

            // Dispatch delete actions to store
            nodeIds.forEach((nodeId) => {
                this.store.dispatch(ControlStructureActions.deleteNode({ nodeId }));
            });

            // Show feedback to user
            this.store.dispatch(
                ControlStructureActions.showToast({
                    message: selectedIds.size > 1 ? `Deleted ${selectedIds.size} nodes` : 'Deleted node',
                    toastType: 'info',
                }),
            );

            // Save to localStorage after deleting nodes
            setTimeout(() => this.saveToLocalStorageNow(), 100);
        } else if (this.deleteContext === 'connection') {
            if (!this.editingLinkId) {
                this.cancelDelete();
                return;
            }

            if (this.isCreatingLayerConnection) {
                // Delete layer connection
                this.layerLinks = this.layerLinks.filter((link) => link.id !== this.editingLinkId);

                // Update layer visualization
                if (this.layerD3Service) {
                    this.layerD3Service.updateGraph(this.layerNodes, this.layerLinks);
                }

                // Save to layer localStorage
                if (this.layerModalNode) {
                    this.saveLayerData(this.layerModalNode.id);
                }

                // Reset modal state
                this.resetConnectionModal();
            } else {
                // Delete main connection - dispatch confirmation action
                this.store.dispatch(ControlStructureActions.confirmDeleteConnection({ linkId: this.editingLinkId }));

                // Save to localStorage after deleting connection (similar to node deletion)
                setTimeout(() => this.saveToLocalStorageNow(), 100);
            }
        } else if (this.deleteContext === 'clear-all') {
            this.stateService.clearAll();
        } else if (this.deleteContext === 'layer-clear-all') {
            if (!this.layerModalNode) {
                this.cancelDelete();
                return;
            }

            this.layerNodes = [];
            this.layerLinks = [];
            this.selectedLayerNodeIds = new Set();

            if (this.layerD3Service) {
                this.layerD3Service.updateGraph(this.layerNodes, this.layerLinks);
            }

            this.saveLayerData(this.layerModalNode.id);
        } else if (this.deleteContext === 'layer-nodes') {
            if (this.selectedLayerNodeIds.size === 0 || !this.layerModalNode) {
                this.cancelDelete();
                return;
            }

            const idsToDelete = new Set(this.selectedLayerNodeIds);

            this.layerNodes = this.layerNodes.filter((node) => !idsToDelete.has(node.id));
            this.layerLinks = this.layerLinks.filter((link) => {
                const sourceId = typeof link.source === 'string' ? link.source : (link.source as any).id;
                const targetId = typeof link.target === 'string' ? link.target : (link.target as any).id;
                return !idsToDelete.has(sourceId) && !idsToDelete.has(targetId);
            });

            this.selectedLayerNodeIds = new Set();

            if (this.layerD3Service) {
                this.layerD3Service.updateGraph(this.layerNodes, this.layerLinks);
            }

            this.saveLayerData(this.layerModalNode.id);
        }

        this.cancelDelete();
    }

    /**
     * Cancel deletion
     */
    cancelDelete(): void {
        this.showDeleteConfirmationModal = false;
        this.deleteContext = null;
        this.deleteMessage = '';
    }

    /**
     * Add new node
     */
    addNode(): void {
        // Get current project ID from route
        this.activatedRoute.paramMap.pipe(first()).subscribe((paramMap) => {
            const projectId = paramMap.get('projectId');
            if (!projectId) return;

            const currentProjectId = parseInt(projectId, 10);
            if (isNaN(currentProjectId)) return;

            const node: ExtendedNode = {
                id: `node-${crypto.randomUUID()}`,
                name: this.newNodeName,
                type: this.newNodeType,
                projectId: currentProjectId,
            };

            // Set defaults for controller nodes
            if (this.newNodeType === 'controller') {
                node.width = 400; // Default collapsed width - consistent with collapse logic
                node.height = 50; // Default collapsed height
                node.collapsed = true; // Default to collapsed
                node.processVariables = [];
                node.controlAlgorithm = '';
                node.style = ControlStructureUtils.getDefaultStyleForType('controller') as NodeStyle;
            } else if (this.newNodeType === 'process') {
                node.width = 450; // 3x wider than default
            }

            this.store.dispatch(ControlStructureActions.addNode({ node }));
            this.store.dispatch(ControlStructureActions.toggleNodeModal({ show: false }));

            // Reset form
            this.newNodeName = '';
            this.newNodeType = 'controller';

            // Open edit view after a short delay
            setTimeout(() => this.openEditViewForNode(node), 100);

            // Save state
            setTimeout(() => this.stateService.saveManually(), 200);
        });
    }

    /**
     * Add connection with label
     */
    addConnectionWithLabel(): void {
        if (this.editingLinkId) {
            if (this.isCreatingLayerConnection) {
                // Edit layer connection
                const link = this.layerLinks.find((l) => l.id === this.editingLinkId);
                if (link) {
                    link.label = this.newConnectionLabel;

                    // Update layer visualization
                    if (this.layerD3Service) {
                        this.layerD3Service.updateGraph(this.layerNodes, this.layerLinks);
                    }

                    // Save to layer localStorage
                    if (this.layerModalNode) {
                        this.saveLayerData(this.layerModalNode.id);
                    }
                }
            } else {
                // Edit main connection
                this.store.dispatch(
                    ControlStructureActions.updateLink({
                        id: this.editingLinkId,
                        changes: { label: this.newConnectionLabel },
                    }),
                );
                this.stateService.saveManually();
            }
            this.resetConnectionModal();
            return;
        }

        combineLatest([this.selectedSourceNode$.pipe(first()), this.selectedTargetNode$.pipe(first())]).subscribe(
            ([source, target]) => {
                // For layer connections, use local data instead of store data
                if (this.isCreatingLayerConnection) {
                    const layerSource = (this as any)._layerConnectionSource;
                    const layerTarget = (this as any)._layerConnectionTarget;

                    if (!layerSource || !layerTarget) {
                        console.error('Missing layer source or target node');
                        return;
                    }

                    // Validate connection type for layer connections
                    if (!this.isValidConnectionType(layerSource, layerTarget, this.newConnectionType)) {
                        this.store.dispatch(
                            ControlStructureActions.showToast({
                                message: `Invalid connection type: ${this.newConnectionType} connections are not allowed between ${layerSource.type} and ${layerTarget.type}`,
                                toastType: 'error',
                            }),
                        );
                        return;
                    }

                    this.createLayerConnection(layerSource, layerTarget);
                } else {
                    // For main connections, use store data
                    if (!source || !target) {
                        console.error('Missing source or target node');
                        return;
                    }

                    // Validate connection type for main connections
                    if (!this.isValidConnectionType(source, target, this.newConnectionType)) {
                        this.store.dispatch(
                            ControlStructureActions.showToast({
                                message: `Invalid connection type: ${this.newConnectionType} connections are not allowed between ${source.type} and ${target.type}`,
                                toastType: 'error',
                            }),
                        );
                        return;
                    }

                    this.createMainConnection(source, target);
                }

                // Reset state
                this.resetConnectionModal();
            },
        );
    }

    /**
     * Reset connection modal state
     */
    resetConnectionModal(): void {
        this.store.dispatch(ControlStructureActions.setSelectedSourceNode({ node: null }));
        this.store.dispatch(ControlStructureActions.setSelectedTargetNode({ node: null }));
        this.store.dispatch(ControlStructureActions.setConnectionType({ connectionType: 'control' }));
        this.store.dispatch(ControlStructureActions.toggleLabelModal({ show: false }));

        this.newConnectionLabel = '';
        this.newConnectionType = 'control';
        this.isBidirectional = false;
        this.editingLinkId = null;
        this.isEditingConnectionLabel = false;

        // Clear layer connection state
        this.isCreatingLayerConnection = false;
        this.pendingLayerSourcePoint = undefined;
        this.pendingLayerTargetPoint = undefined;

        // Clear local layer connection data
        (this as any)._layerConnectionSource = undefined;
        (this as any)._layerConnectionTarget = undefined;
    }

    deleteConnection(): void {
        if (!this.editingLinkId) {
            console.warn('No connection selected for deletion');
            return;
        }

        if (this.isCreatingLayerConnection) {
            this.openDeleteConfirmation('connection');
        } else {
            // Close the edit modal first so we don't have overlapping modals
            // The editingLinkId is preserved until resetConnectionModal is called
            this.store.dispatch(ControlStructureActions.toggleLabelModal({ show: false }));
            this.openDeleteConfirmation('connection');
        }
    }

    /**
     * Set connection type
     */
    setConnectionType(type: 'control' | 'feedback'): void {
        this.store.dispatch(ControlStructureActions.setConnectionType({ connectionType: type }));
        this.store.dispatch(
            ControlStructureActions.showToast({
                message: `Connection type set to: ${type}`,
                toastType: 'info',
            }),
        );
    }

    /**
     * Handle drag and drop
     */
    onDrop(event: DragEvent): void {
        event.preventDefault();
        const componentType = event.dataTransfer?.getData('componentType');
        if (!componentType || !this.svgElement?.nativeElement) return;

        const d3Elements = this.d3Service.getD3Elements();
        if (!d3Elements) return;

        // Use D3's pointer method for proper coordinate transformation
        // This handles all zoom/pan transformations automatically
        const [x, y] = d3.pointer(event, d3Elements.container.node());

        // Define default dimensions based on component type
        let nodeWidth = 150;
        let nodeHeight = 50;

        // Get current project ID from route
        this.activatedRoute.paramMap.pipe(first()).subscribe((paramMap) => {
            const projectId = paramMap.get('projectId');
            if (!projectId) return;

            const currentProjectId = parseInt(projectId, 10);
            if (isNaN(currentProjectId)) return;

            const node: ExtendedNode = {
                id: `node-${crypto.randomUUID()}`,
                type: componentType as any,
                name: `New ${componentType}`,
                x: x - nodeWidth / 2, // Center using node width
                y: y - nodeHeight / 2, // Center using node height
                projectId: currentProjectId,
            };

            if (componentType === 'controller') {
                node.width = 400; // Default collapsed width - consistent with collapse logic
                node.height = 50; // Default collapsed height
                node.collapsed = true; // Default to collapsed
                node.processVariables = [];
                node.controlAlgorithm = '';
            } else if (componentType === 'process') {
                node.width = 450;
                node.height = 50;
            }

            this.store.dispatch(ControlStructureActions.addNode({ node }));
            setTimeout(() => this.openEditViewForNode(node), 100);
        });
    }

    allowDrop(event: DragEvent): void {
        event.preventDefault();
    }

    // =============================================================================
    // NODE EDITING METHODS
    // =============================================================================

    /**
     * Open edit view for a node
     */
    private openEditViewForNode(node: ExtendedNode): void {
        // Ensure we have the latest node data
        let currentNode = node;

        // If this might be a layer node, check layer nodes first
        const layerNode = this.layerNodes.find((n) => n.id === node.id);
        if (layerNode) {
            currentNode = layerNode;
        }

        const processVariables =
            currentNode.type === 'controller'
                ? Array.isArray(currentNode.processVariables)
                    ? [...currentNode.processVariables]
                    : []
                : [];

        // Add temporary IDs to existing variables for better tracking
        const processVariablesWithIds = processVariables.map((pv: any, index: number) => ({
            ...pv,
            _tempId: `existing_${index}_${Date.now()}`,
            // Ensure new fields are present if they were missing in old data
            description: pv.description || '',
            type: pv.type || ProcessVariableType.DISCRETE,
            // Deep copy arrays to avoid mutating frozen NgRx state
            possibleValues: [...(pv.possibleValues || [])],
            possibleRanges: pv.possibleRanges ? pv.possibleRanges.map((r: any) => ({ ...r })) : [],
        }));

        this.editingNodeData = {
            id: currentNode.id,
            name: currentNode.name,
            type: currentNode.type,
            // Deep copy process variables for the backup state as well
            processVariables: processVariables.map((pv: any) => ({
                ...pv,
                possibleValues: [...(pv.possibleValues || [])],
                possibleRanges: pv.possibleRanges ? pv.possibleRanges.map((r: any) => ({ ...r })) : [],
            })),
            controlAlgorithm: currentNode.controlAlgorithm,
        };

        this.editingFormData = {
            id: currentNode.id,
            name: currentNode.name,
            type: currentNode.type,
            processVariables: processVariablesWithIds,
            controlAlgorithm: currentNode.controlAlgorithm || '',
        };

        // Focus name input
        setTimeout(() => {
            if (!isPlatformBrowser(this.platformId)) return;
            const nameInput = document.getElementById('nodeName') as HTMLInputElement;
            if (nameInput) {
                nameInput.focus();
                nameInput.select();
            }
        }, 100);
    }

    /**
     * Save node changes
     */
    saveNodeName(): void {
        if (!this.editingFormData || !this.editingNodeData) return;

        this.syncFormToNodeData();
        const { id, name, processVariables, controlAlgorithm } = this.editingNodeData;

        if (name.trim()) {
            // Validate unique variable names
            const variableNames = new Set<string>();
            const duplicates = new Set<string>();

            processVariables.forEach((pv) => {
                const trimmedName = pv.name.trim();
                if (trimmedName) {
                    if (variableNames.has(trimmedName)) {
                        duplicates.add(trimmedName);
                    }
                    variableNames.add(trimmedName);
                }
            });

            if (duplicates.size > 0) {
                this.store.dispatch(
                    ControlStructureActions.showToast({
                        message: `Duplicate process variable names found: ${Array.from(duplicates).join(', ')}. Names must be unique.`,
                        toastType: 'error',
                    }),
                );
                return;
            }

            // Allow all process variables, including empty ones
            const nodeChanges = {
                name: name.trim(),
                processVariables: processVariables,
                controlAlgorithm: controlAlgorithm?.trim() || '',
            };

            // Check if this is a layer node
            const isLayerNode = this.layerNodes.find((n) => n.id === id);

            if (isLayerNode) {
                // Update layer node
                const nodeIndex = this.layerNodes.findIndex((n) => n.id === id);
                if (nodeIndex !== -1) {
                    this.layerNodes[nodeIndex] = { ...this.layerNodes[nodeIndex], ...nodeChanges };

                    // Update layer visualization
                    if (this.layerD3Service) {
                        this.layerD3Service.updateGraph(this.layerNodes, this.layerLinks);
                    }

                    // Save layer data to localStorage
                    if (this.layerModalNode) {
                        this.saveLayerData(this.layerModalNode.id);
                    }
                }
            } else {
                // Update main store node
                this.store.dispatch(
                    ControlStructureActions.updateNode({
                        id,
                        changes: nodeChanges,
                    }),
                );

                // Force immediate update of main visualization
                setTimeout(() => {
                    this.nodes$.pipe(first()).subscribe((nodes) => {
                        this.links$.pipe(first()).subscribe((links) => {
                            this.d3Service.updateGraph(nodes, links);
                        });
                    });
                }, 50);

                this.stateService.saveManually();
            }

            this.editingNodeData = null;
            this.editingFormData = null;
        }
    }

    /**
     * Cancel editing
     */
    cancelEditing(): void {
        this.editingNodeData = null;
        this.editingFormData = null;
    }

    /**
     * Add process variable
     */
    addProcessVariable(): void {
        if (!this.editingFormData) return;

        this.editingFormData.processVariables = this.editingFormData.processVariables || [];

        // Create new variable with unique ID to help with tracking
        const newVariable: ProcessVariableFormState & { _tempId: string } = {
            name: '',
            description: '',
            type: ProcessVariableType.DISCRETE,
            possibleValues: [],
            possibleRanges: [],
            _tempId: `var_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        };

        this.editingFormData.processVariables.push(newVariable);

        setTimeout(() => {
            if (!isPlatformBrowser(this.platformId)) return;
            const inputs = document.querySelectorAll('.variable-row input:first-child');
            const lastInput = inputs[inputs.length - 1] as HTMLInputElement;
            if (lastInput) lastInput.focus();
        }, 50);
    }

    /**
     * Remove process variable
     */
    removeProcessVariable(index: number): void {
        if (!this.editingFormData?.processVariables) return;

        this.editingFormData.processVariables.splice(index, 1);

        if (this.editingFormData.processVariables.length > 0) {
            const focusIndex = Math.min(index, this.editingFormData.processVariables.length - 1);
            setTimeout(() => {
                if (!isPlatformBrowser(this.platformId)) return;
                const inputs = document.querySelectorAll('.variable-row input:first-child');
                const inputToFocus = inputs[focusIndex] as HTMLInputElement;
                if (inputToFocus) inputToFocus.focus();
            }, 50);
        }
    }

    /**
     * Sync form data to node data
     */
    private syncFormToNodeData(): void {
        if (this.editingFormData && this.editingNodeData) {
            this.editingNodeData.name = this.editingFormData.name;
            // Clean up temp IDs when syncing
            this.editingNodeData.processVariables = this.editingFormData.processVariables.map((pv) => ({
                name: pv.name,
                description: pv.description,
                type: pv.type,
                possibleValues: pv.possibleValues,
                possibleRanges: pv.possibleRanges,
            }));
            this.editingNodeData.controlAlgorithm = this.editingFormData.controlAlgorithm;
        }
    }

    /**
     * Track by function for process variables to maintain input stability
     */
    trackByVariableId(index: number, item: any): any {
        // Use temp ID if available, otherwise fall back to index + content as identifier
        return item._tempId || `${index}_${item.name}_${item.type}`;
    }

    /**
     * Track by function for ngFor (fallback)
     */
    trackByIndex(index: number): number {
        return index;
    }

    // =============================================================================
    // TOOLBAR METHODS
    // =============================================================================

    /**
     * Toggle grid visibility
     */
    toggleGrid(): void {
        this.store.dispatch(ControlStructureActions.toggleGrid());
    }

    /**
     * Center view
     */
    centerView(): void {
        this.d3Service.centerView(undefined, undefined, this.graphContainer?.nativeElement);
    }

    /**
     * Zoom in
     */
    zoomIn(): void {
        this.d3Service.zoomIn();
    }

    /**
     * Zoom out
     */
    zoomOut(): void {
        this.d3Service.zoomOut();
    }

    /**
     * Clear all nodes and connections
     */
    clearAll(): void {
        this.openDeleteConfirmation('clear-all');
    }

    /**
     * Export as image
     */
    async exportAsImage(): Promise<void> {
        const image = await this.captureControlStructureImage();
        if (!image) return;

        // Get project name for filename
        let projectName = 'control-structure';
        const paramMap = await this.activatedRoute.paramMap.pipe(first()).toPromise() as import('@angular/router').ParamMap;
        const projectId = paramMap.get('projectId');
        if (projectId) {
            const id = parseInt(projectId, 10);
            if (!isNaN(id)) {
                try {
                    const name = await this.userProjectsService.getProjectName(id).pipe(first()).toPromise();
                    projectName = (name ?? '').replace(/[^a-zA-Z0-9-_]/g, '_');
                } catch {
                    projectName = '';
                }
            }
        }

        const link = document.createElement('a');
        link.download = `${projectName}_control-structure.png`;
        link.href = image;
        link.click();
    }

    /**
     * Export layer as image
     */
    async exportLayerAsImage(): Promise<void> {
        if (
            !isPlatformBrowser(this.platformId) ||
            !this.layerSvgElement?.nativeElement ||
            !this.layerModalNode
        ) {
            return;
        }

        // Use the controller's name for the filename, fallback to 'layer'
        let layerName = (this.layerModalNode.name ?? '').replace(/[^a-zA-Z0-9-_]/g, '_') || 'layer';

        const svgElement = this.layerSvgElement.nativeElement;
        const svgCopy = svgElement.cloneNode(true) as SVGElement;

        const tempContainer = document.createElement('div');
        tempContainer.style.position = 'absolute';
        tempContainer.style.left = '-9999px';
        tempContainer.style.top = '-9999px';
        document.body.appendChild(tempContainer);

        svgCopy.style.backgroundColor = 'white';
        svgCopy.setAttribute('width', '1920px');
        svgCopy.setAttribute('height', '1080px');
        tempContainer.appendChild(svgCopy);

        try {
            const canvas = await html2canvas(tempContainer, {
                backgroundColor: 'white',
                scale: 2,
                logging: false,
                width: 1920,
                height: 1080,
            });

            const image = canvas.toDataURL('image/png', 1.0);
            const link = document.createElement('a');
            link.download = `${layerName}_layer-control-structure.png`;
            link.href = image;
            link.click();
        } finally {
            document.body.removeChild(tempContainer);
        }
    }

    // =============================================================================
    // MODAL METHODS
    // =============================================================================

    /**
     * Capture the control structure SVG as a PNG data URL for reuse (download/report).
     */
    async captureControlStructureImage(): Promise<string | undefined> {
        if (!isPlatformBrowser(this.platformId) || !this.svgElement?.nativeElement) return undefined;

        const bounds = this.getGraphBounds();
        if (!bounds) {
            // Nothing to render; let callers show placeholders
            return undefined;
        }
        const padding = 60;
        const minWidth = 1400;
        const minHeight = 1000;
        let captureWidth = 1800;
        let captureHeight = 1200;

        const svgElement = this.svgElement.nativeElement;
        const svgCopy = svgElement.cloneNode(true) as SVGElement;

        const mainGroup = svgCopy.querySelector('g.main-container');
        const gridBackground = svgCopy.querySelector('.grid-background');
        if (gridBackground) {
            gridBackground.setAttribute('opacity', '0.08');
        }

        if (bounds && mainGroup) {
            const areaMinX = bounds.minX - padding;
            const areaMinY = bounds.minY - padding;
            const areaWidth = bounds.width + padding * 2;
            const areaHeight = bounds.height + padding * 2;

            captureWidth = Math.max(areaWidth, minWidth);
            captureHeight = Math.max(areaHeight, minHeight);

            const scaleFit = Math.min(captureWidth / areaWidth, captureHeight / areaHeight);
            const clampedScale = Math.min(Math.max(scaleFit, 1), 2.2);

            const extraX = (captureWidth - areaWidth * clampedScale) / 2;
            const extraY = (captureHeight - areaHeight * clampedScale) / 2;

            const translateX = extraX - areaMinX * clampedScale;
            const translateY = extraY - areaMinY * clampedScale;

            mainGroup.setAttribute('transform', `translate(${translateX}, ${translateY}) scale(${clampedScale})`);
        }

        svgCopy.setAttribute('viewBox', `0 0 ${captureWidth} ${captureHeight}`);

        // Render size for html2canvas; resolution will be boosted by scale
        svgCopy.setAttribute('width', `${captureWidth}px`);
        svgCopy.setAttribute('height', `${captureHeight}px`);

        const tempContainer = document.createElement('div');
        tempContainer.style.position = 'absolute';
        tempContainer.style.left = '-9999px';
        tempContainer.style.top = '-9999px';
        document.body.appendChild(tempContainer);

        svgCopy.style.backgroundColor = 'white';
        tempContainer.appendChild(svgCopy);

        try {
            const canvas = await html2canvas(tempContainer, {
                backgroundColor: 'white',
                scale: 2.5,
                logging: false,
                width: captureWidth,
                height: captureHeight
            });

            return canvas.toDataURL('image/png', 1.0);
        } catch (error) {
            console.error('Failed to capture control structure image', error);
            return undefined;
        } finally {
            document.body.removeChild(tempContainer);
        }
    }

    /**
     * Expose a global helper for headless/puppeteer-driven captures.
     */
    private exposeSnapshotGlobally(): void {
        if (!isPlatformBrowser(this.platformId)) return;
        (window as any).exportControlStructureReady = true;
        (window as any).exportControlStructure = () => this.captureControlStructureImage();
    }

    private getGraphBounds(): { minX: number; minY: number; width: number; height: number } | null {
        const d3Elements = this.d3Service.getD3Elements();
        const nodes = d3Elements?.simulation?.nodes?.() || [];

        if (!nodes.length) return null;

        let minX = Infinity, maxX = -Infinity;
        let minY = Infinity, maxY = -Infinity;

        nodes.forEach((node: any) => {
            if (typeof node.x === 'number' && typeof node.y === 'number') {
                const nodeWidth = node.width || ControlStructureUtils.DEFAULT_NODE_WIDTH;
                const nodeHeight = node.height || ControlStructureUtils.DEFAULT_NODE_HEIGHT;
                const left = node.x - nodeWidth / 2;
                const right = node.x + nodeWidth / 2;
                const top = node.y - nodeHeight / 2;
                const bottom = node.y + nodeHeight / 2;
                minX = Math.min(minX, left);
                maxX = Math.max(maxX, right);
                minY = Math.min(minY, top);
                maxY = Math.max(maxY, bottom);
            }
        });

        if (minX === Infinity || maxX === -Infinity || minY === Infinity || maxY === -Infinity) return null;
        return { minX, minY, width: maxX - minX, height: maxY - minY };
    }

    /**
     * Toggle node modal
     */
    toggleNodeModal(show: boolean): void {
        this.store.dispatch(ControlStructureActions.toggleNodeModal({ show }));
    }

    /**
     * Toggle label modal
     */
    toggleLabelModal(show: boolean): void {
        if (show) {
            this.store.dispatch(ControlStructureActions.setConnectionType({ connectionType: 'control' }));
        }
        this.store.dispatch(ControlStructureActions.toggleLabelModal({ show }));
    }

    /**
     * Open layer modal
     */
    openLayerModal(node: ExtendedNode): void {
        this.layerModalNode = node;
        this.showLayerModal = true;

        // Load layer data from localStorage
        this.loadLayerData(node.id);

        // Initialize layer D3 visualization after the modal renders
        setTimeout(() => this.initializeLayerVisualization(), 100);
    }

    /**
     * Close layer modal
     */
    closeLayerModal(): void {
        this.showLayerModal = false;
        this.layerModalNode = null;
    }

    /**
     * Save layer changes
     */
    saveLayerChanges(): void {
        if (this.layerModalNode) {
            this.saveLayerData(this.layerModalNode.id);
        }
        this.closeLayerModal();
    }

    // =============================================================================
    // STYLE MANAGEMENT
    // =============================================================================

    /**
     * Handle style changes from style palette
     */
    onStyleChange(event: { nodeIds: string[]; style: Partial<NodeStyle> }): void {
        const { nodeIds, style } = event;
        if (!nodeIds.length) return;

        // Apply styles immediately to D3 visualization
        nodeIds.forEach((nodeId) => {
            // Get current node to merge with existing style
            this.nodes$.pipe(first()).subscribe((nodes) => {
                const node = nodes.find((n) => n.id === nodeId);
                if (node) {
                    // Merge partial style with existing node style or default style
                    const currentStyle = node.style || ControlStructureUtils.getDefaultStyleForType(node.type);
                    const mergedStyle = { ...currentStyle, ...style } as NodeStyle;

                    // Apply to D3 visualization immediately
                    this.d3Service.applyNodeStyle(nodeId, mergedStyle);

                    // Also apply to layer visualization if this is a layer node
                    if (this.layerD3Service) {
                        const layerNode = this.layerNodes.find((n) => n.id === nodeId);
                        if (layerNode) {
                            this.layerD3Service.applyNodeStyle(nodeId, mergedStyle);
                        }
                    }
                }
            });

            // Dispatch to store for persistence (the reducer will handle merging)
            this.store.dispatch(
                ControlStructureActions.updateNodeStyle({
                    id: nodeId,
                    style: style,
                }),
            );
        });

        this.stateService.saveManually();
    }

    // =============================================================================
    // GETTERS FOR TEMPLATE
    // =============================================================================

    private handleNodeClick(_event: MouseEvent, node: ExtendedNode): void {
        if (node.type === 'controller') {
            this.lastClickedController$.next(node);
        } else {
            this.lastClickedController$.next(null);
        }

        // Check if we're in connection creation mode
        let isInConnectionMode = false;
        this.selectedSourceNode$.pipe(first()).subscribe((source) => {
            isInConnectionMode = !!source;
        });

        if (isInConnectionMode) {
            // Handle connection logic
            let subscription = this.store
                .select(ControlStructureSelectors.selectSelectedSourceNode)
                .pipe(first())
                .subscribe({
                    next: (selectedSource) => {
                        if (!selectedSource) {
                            this.store.dispatch(ControlStructureActions.setSelectedSourceNode({ node }));
                            this.store.dispatch(
                                ControlStructureActions.showToast({
                                    message: 'Select a target node to create a connection',
                                    toastType: 'info',
                                }),
                            );
                        } else if (selectedSource.id !== node.id) {
                            this.store.dispatch(ControlStructureActions.setSelectedTargetNode({ node }));
                            this.store.dispatch(ControlStructureActions.toggleLabelModal({ show: true }));
                        }
                    },
                    complete: () => {
                        subscription.unsubscribe();
                    },
                });
        }
    }

    private handleNodeDoubleClick(_event: MouseEvent, node: ExtendedNode): void {
        // Find the node in the current state
        this.nodes$.pipe(first()).subscribe((nodes) => {
            const currentNode = nodes.find((n) => n.id === node.id);
            if (!currentNode) {
                console.error('Node not found in current state:', node.id);
                return;
            }

            // Open the edit view for the node
            this.openEditViewForNode(currentNode);
        });
    }

    private handleConnectionStart(
        sourceNode: ExtendedNode,
        targetNode: ExtendedNode,
        sourcePoint: ConnectionPoint,
        targetPoint: ConnectionPoint,
    ): void {
        // Validate the connection before proceeding
        if (!this.isValidConnection(sourceNode, targetNode)) {
            // Show error toast for invalid connection
            this.store.dispatch(
                ControlStructureActions.showToast({
                    message: 'Invalid Connection',
                    toastType: 'error',
                }),
            );
            return;
        }

        // Store the connection points for later use
        (this as any)._pendingSourcePoint = sourcePoint;
        (this as any)._pendingTargetPoint = targetPoint;

        // Open the connection modal
        this.openConnectionModal(sourceNode, targetNode);
    }

    /**
     * Validate if a connection between two nodes is semantically correct according to STPA principles
     *
     * Valid connections:
     * - Controller → Actuator
     * - Actuator → Controlled Process
     * - Controlled Process → Sensor
     * - Sensor → Controller
     * - Controller → Controller (for hierarchical control)
     * - Controller → Controlled Process (optional, for high-level control)
     * - Process Model → Controller
     * - Sensor → Process Model (optional)
     */
    private isValidConnection(sourceNode: ExtendedNode, targetNode: ExtendedNode): boolean {
        // Skip validation for group nodes (they can connect to anything)
        if (
            (sourceNode.name && sourceNode.name.toLowerCase().includes('group')) ||
            (targetNode.name && targetNode.name.toLowerCase().includes('group'))
        ) {
            return true;
        }

        const sourceType = sourceNode.type;
        const targetType = targetNode.type;

        // Check for Process Model nodes (special case based on node name)
        const isSourceProcessModel = sourceNode.name && sourceNode.name.toLowerCase().includes('process model');
        const isTargetProcessModel = targetNode.name && targetNode.name.toLowerCase().includes('process model');

        // Special rules for Process Model nodes
        if (isSourceProcessModel) {
            // Process Model → Controller
            return targetType === 'controller';
        }

        if (isTargetProcessModel) {
            // Sensor → Process Model (optional)
            return sourceType === 'sensor';
        }

        // Define valid connection rules (updated to match D3 service)
        const validConnections: { [key: string]: string[] } = {
            controller: ['actuator', 'process', 'controller'], // Controller → Actuator, Process, Controller
            actuator: ['process'], // Actuator → Controlled Process
            process: ['sensor'], // Controlled Process → Sensor
            sensor: ['controller'], // Sensor → Controller
        };

        // Check if the connection is valid
        const allowedTargets = validConnections[sourceType];
        return allowedTargets && allowedTargets.includes(targetType);
    }

    /**
     * Validate if a specific connection type is valid for the given node types according to STPA principles
     *
     * Valid connection types:
     * - Controller → Actuator: control
     * - Controller → Process: control
     * - Controller → Controller: control
     * - Actuator → Process: control
     * - Process → Sensor: feedback
     * - Sensor → Controller: feedback
     * - Process Model → Controller: feedback
     * - Sensor → Process Model: feedback
     */
    private isValidConnectionType(
        sourceNode: ExtendedNode,
        targetNode: ExtendedNode,
        connectionType: 'control' | 'feedback',
    ): boolean {
        // Skip validation for group nodes (they can connect with any type)
        if (
            (sourceNode.name && sourceNode.name.toLowerCase().includes('group')) ||
            (targetNode.name && targetNode.name.toLowerCase().includes('group'))
        ) {
            return true;
        }

        const sourceType = sourceNode.type;
        const targetType = targetNode.type;

        // Check for Process Model nodes (special case based on node name)
        const isSourceProcessModel = sourceNode.name && sourceNode.name.toLowerCase().includes('process model');
        const isTargetProcessModel = targetNode.name && targetNode.name.toLowerCase().includes('process model');

        // Special rules for Process Model nodes
        if (isSourceProcessModel) {
            // Process Model → Controller: should be feedback
            return connectionType === 'feedback';
        }

        if (isTargetProcessModel) {
            // Sensor → Process Model: should be feedback
            return connectionType === 'feedback';
        }

        // Define valid connection type rules based on STPA principles
        // Using arrays to support multiple valid connection types for each pair
        const connectionTypeRules: { [key: string]: { [key: string]: ('control' | 'feedback')[] } } = {
            controller: {
                actuator: ['control'], // Controller → Actuator: control actions only
                process: ['control'], // Controller → Process: control actions only
                controller: ['control', 'feedback'], // Controller → Controller: both control and feedback allowed
            },
            actuator: {
                process: ['control'], // Actuator → Process: control actions only
            },
            process: {
                sensor: ['feedback'], // Process → Sensor: process state/feedback only
            },
            sensor: {
                controller: ['feedback'], // Sensor → Controller: sensor feedback only
            },
        };

        // Check if the connection type is valid for the given node types
        const validTypes = connectionTypeRules[sourceType]?.[targetType];
        return validTypes ? validTypes.includes(connectionType) : false;
    }

    /**
     * Get valid connection types for a given node pair
     */
    private getValidConnectionTypes(sourceNode: ExtendedNode, targetNode: ExtendedNode): ('control' | 'feedback')[] {
        const validTypes: ('control' | 'feedback')[] = [];

        if (this.isValidConnectionType(sourceNode, targetNode, 'control')) {
            validTypes.push('control');
        }

        if (this.isValidConnectionType(sourceNode, targetNode, 'feedback')) {
            validTypes.push('feedback');
        }

        return validTypes;
    }

    moveValueUp(variable: any, index: number): void {
        if (!variable.possibleValues || index <= 0) return;
        const values = variable.possibleValues;
        [values[index - 1], values[index]] = [values[index], values[index - 1]];
    }

    moveValueDown(variable: any, index: number): void {
        if (!variable.possibleValues || index >= variable.possibleValues.length - 1) return;
        const values = variable.possibleValues;
        [values[index], values[index + 1]] = [values[index + 1], values[index]];
    }

    /**
     * Check if control connection type is valid for current node pair
     */
    isControlConnectionValid(): boolean {
        let isValid = false;

        if (this.isCreatingLayerConnection) {
            const layerSource = (this as any)._layerConnectionSource;
            const layerTarget = (this as any)._layerConnectionTarget;
            if (layerSource && layerTarget) {
                isValid = this.isValidConnectionType(layerSource, layerTarget, 'control');
            }
        } else {
            combineLatest([this.selectedSourceNode$.pipe(first()), this.selectedTargetNode$.pipe(first())]).subscribe(
                ([source, target]) => {
                    if (source && target) {
                        isValid = this.isValidConnectionType(source, target, 'control');
                    }
                },
            );
        }

        return isValid;
    }

    /**
     * Check if feedback connection type is valid for current node pair
     */
    isFeedbackConnectionValid(): boolean {
        let isValid = false;

        if (this.isCreatingLayerConnection) {
            const layerSource = (this as any)._layerConnectionSource;
            const layerTarget = (this as any)._layerConnectionTarget;
            if (layerSource && layerTarget) {
                isValid = this.isValidConnectionType(layerSource, layerTarget, 'feedback');
            }
        } else {
            combineLatest([this.selectedSourceNode$.pipe(first()), this.selectedTargetNode$.pipe(first())]).subscribe(
                ([source, target]) => {
                    if (source && target) {
                        isValid = this.isValidConnectionType(source, target, 'feedback');
                    }
                },
            );
        }

        return isValid;
    }

    private handleNodePositionUpdate(nodeId: string, x: number, y: number): void {
        this.store.dispatch(
            ControlStructureActions.updateNodePosition({
                id: nodeId,
                x: x,
                y: y,
            }),
        );

        // Save to localStorage after position update
        setTimeout(() => this.saveToLocalStorageNow(), 100);
    }

    private handleNodeDimensionsUpdate(nodeId: string, width: number, height: number): void {
        this.store.dispatch(
            ControlStructureActions.updateNodeDimensions({
                id: nodeId,
                width: width,
                height: height,
            }),
        );

        // Save to localStorage after dimensions update
        setTimeout(() => this.saveToLocalStorageNow(), 100);
    }

    private handleSelectionChange(selectedIds: Set<string>): void {
        // Sync the D3 service selection with the selection service
        this.selectionService.setSelectedNodeIds(selectedIds);

        // Update internal state for style palette
        // The selectedNodesArray getter will use this information
        // Force change detection for components that depend on selection
        setTimeout(() => {
            // This will trigger change detection for components that depend on selection
        }, 0);
    }

    private saveToLocalStorageNow(): void {
        this.stateService.saveManually();
    }

    private openConnectionModal(sourceNode: ExtendedNode, targetNode: ExtendedNode): void {
        // Check if this is a layer connection by looking at node IDs
        this.isCreatingLayerConnection = sourceNode.id.startsWith('layer-') || targetNode.id.startsWith('layer-');

        if (this.isCreatingLayerConnection) {
            // For layer connections, don't use the store to avoid triggering main D3 updates
            // We'll handle the modal state locally for layer connections
            this.store.dispatch(ControlStructureActions.toggleLabelModal({ show: true }));

            // Store layer connection data locally (not in store)
            (this as any)._layerConnectionSource = sourceNode;
            (this as any)._layerConnectionTarget = targetNode;
        } else {
            // For main connections, use the store as before
            this.store.dispatch(ControlStructureActions.setSelectedSourceNode({ node: sourceNode }));
            this.store.dispatch(ControlStructureActions.setSelectedTargetNode({ node: targetNode }));
            this.store.dispatch(ControlStructureActions.toggleLabelModal({ show: true }));
        }

        // Set default connection type based on what's valid for these node types
        const validTypes = this.getValidConnectionTypes(sourceNode, targetNode);
        if (validTypes.length > 0) {
            // Default to 'control' if valid, otherwise use the first valid type
            this.newConnectionType = validTypes.includes('control') ? 'control' : validTypes[0];
        } else {
            // Fallback to 'control' if no valid types found (shouldn't happen if connection validation is working)
            this.newConnectionType = 'control';
        }
    }

    private handleConnectionLabelEdit(link: Link): void {
        // Check if this is a layer link
        const isLayerLink = this.layerLinks.find((l) => l.id === link.id);

        if (isLayerLink) {
            // Handle layer link editing
            const layerLink = this.layerLinks.find((l) => l.id === link.id);
            if (!layerLink) {
                console.warn('Layer link not found for editing:', link.id);
                return;
            }

            // Find source and target nodes in layer nodes
            const sourceNode = this.layerNodes.find(
                (n) =>
                    n.id ===
                    (typeof layerLink.source === 'string' ? layerLink.source : (layerLink.source as ExtendedNode).id),
            );
            const targetNode = this.layerNodes.find(
                (n) =>
                    n.id ===
                    (typeof layerLink.target === 'string' ? layerLink.target : (layerLink.target as ExtendedNode).id),
            );

            if (!sourceNode || !targetNode) {
                console.error('Source or target node not found for layer link:', layerLink);
                return;
            }

            // For layer connections, don't use the store to avoid triggering main D3 updates
            // Store layer connection data locally
            (this as any)._layerConnectionSource = sourceNode;
            (this as any)._layerConnectionTarget = targetNode;

            this.store.dispatch(ControlStructureActions.setConnectionType({ connectionType: layerLink.type }));

            this.newConnectionLabel = layerLink.label || '';
            this.newConnectionType =
                layerLink.type === 'control' || layerLink.type === 'feedback' ? layerLink.type : 'control';
            this.isBidirectional = false; // Cannot edit this for now

            this.editingLinkId = layerLink.id;
            this.isEditingConnectionLabel = true;
            this.isCreatingLayerConnection = true;

            this.store.dispatch(ControlStructureActions.toggleLabelModal({ show: true }));
        } else {
            // Handle main link editing (existing code)
            this.links$.pipe(first()).subscribe((links) => {
                const currentLink = links.find((l) => l.id === link.id);
                if (!currentLink) {
                    console.warn('Link not found for editing:', link.id);
                    return;
                }

                this.nodes$.pipe(first()).subscribe((nodes) => {
                    const sourceNode = nodes.find(
                        (n) =>
                            n.id ===
                            (typeof currentLink.source === 'string'
                                ? currentLink.source
                                : (currentLink.source as ExtendedNode).id),
                    );
                    const targetNode = nodes.find(
                        (n) =>
                            n.id ===
                            (typeof currentLink.target === 'string'
                                ? currentLink.target
                                : (currentLink.target as ExtendedNode).id),
                    );

                    if (!sourceNode || !targetNode) {
                        console.error('Source or target node not found for link:', currentLink);
                        return;
                    }

                    // Set the state for the "add connection" modal
                    this.store.dispatch(ControlStructureActions.setSelectedSourceNode({ node: sourceNode }));
                    this.store.dispatch(ControlStructureActions.setSelectedTargetNode({ node: targetNode }));
                    this.store.dispatch(
                        ControlStructureActions.setConnectionType({ connectionType: currentLink.type }),
                    );

                    this.newConnectionLabel = currentLink.label || '';
                    this.newConnectionType =
                        currentLink.type === 'control' || currentLink.type === 'feedback'
                            ? currentLink.type
                            : 'control';
                    this.isBidirectional = false; // Cannot edit this for now

                    this.editingLinkId = currentLink.id;
                    this.isEditingConnectionLabel = true;
                    this.isCreatingLayerConnection = false;

                    this.store.dispatch(ControlStructureActions.toggleLabelModal({ show: true }));
                });
            });
        }
    }

    // =============================================================================
    // LAYER MANAGEMENT
    // =============================================================================

    /**
     * Load layer data from localStorage
     */
    private loadLayerData(nodeId: string): void {
        if (!isPlatformBrowser(this.platformId)) return;

        const layerKey = `control-structure-layer-${nodeId}`;
        const savedLayer = localStorage.getItem(layerKey);

        if (savedLayer) {
            try {
                const layerData = JSON.parse(savedLayer);
                this.layerNodes = layerData.nodes || [];
                this.layerLinks = layerData.links || [];
                this.selectedLayerNodeIds = new Set();
            } catch (error) {
                console.error('Error loading layer data:', error);
                this.layerNodes = [];
                this.layerLinks = [];
                this.selectedLayerNodeIds = new Set();
            }
        } else {
            this.layerNodes = [];
            this.layerLinks = [];
            this.selectedLayerNodeIds = new Set();
        }
    }

    /**
     * Save layer data to localStorage
     */
    private saveLayerData(nodeId: string): void {
        if (!isPlatformBrowser(this.platformId)) return;

        const layerKey = `control-structure-layer-${nodeId}`;
        const layerData = {
            nodes: this.layerNodes,
            links: this.layerLinks,
        };

        localStorage.setItem(layerKey, JSON.stringify(layerData));
    }

    /**
     * Initialize layer D3 visualization
     */
    private initializeLayerVisualization(): void {
        if (
            !isPlatformBrowser(this.platformId) ||
            !this.layerSvgElement?.nativeElement ||
            !this.layerGraphContainer?.nativeElement
        ) {
            return;
        }

        try {
            // Create a new D3 visualization service instance for the layer
            this.layerD3Service = new D3VisualizationService(this.platformId);

            // Set layer context to prevent showing layer icons in layer modal
            this.layerD3Service.setLayerContext(true);

            const layerD3Elements = this.layerD3Service.initializeD3(
                this.layerSvgElement.nativeElement,
                this.layerGraphContainer.nativeElement,
            );

            if (!layerD3Elements) {
                console.error('Failed to initialize layer D3 visualization');
                return;
            }

            // Setup event callbacks for layer visualization
            this.layerD3Service.setEventCallbacks({
                onNodeClick: (event, node) => this.handleLayerNodeClick(event, node),
                onNodeDoubleClick: (event, node) => this.handleLayerNodeDoubleClick(event, node),
                onConnectionStart: (sourceNode, targetNode, sourcePoint, targetPoint) =>
                    this.handleLayerConnectionStart(sourceNode, targetNode, sourcePoint, targetPoint),
                onNodePositionUpdate: (nodeId, x, y) => this.handleLayerNodePositionUpdate(nodeId, x, y),
                onNodeDimensionsUpdate: (nodeId, width, height) =>
                    this.handleLayerNodeDimensionsUpdate(nodeId, width, height),
                onSelectionChange: (selectedIds) => this.handleLayerSelectionChange(selectedIds),
                onError: (message) => {
                    // Show error toast when invalid connections are attempted in layer modal
                    this.store.dispatch(
                        ControlStructureActions.showToast({
                            message: message,
                            toastType: 'error',
                        }),
                    );
                },
                // Edge editing callbacks for layer view
                onEdgeSelectionChange: (selectedEdgeIds) => this.handleLayerEdgeSelectionChange(selectedEdgeIds),
                onEdgeTargetChange: (edgeId, newTargetNodeId, newTargetPoint) =>
                    this.handleLayerEdgeTargetChange(edgeId, newTargetNodeId, newTargetPoint),
                onEdgeSourceChange: (edgeId, newSourceNodeId, newSourcePoint) =>
                    this.handleLayerEdgeSourceChange(edgeId, newSourceNodeId, newSourcePoint),
                onEdgeRouteChange: (edgeId, newRoute) => this.handleLayerEdgeRouteChange(edgeId, newRoute),
            });

            // Update the layer graph with current data
            this.layerD3Service.updateGraph(this.layerNodes, this.layerLinks);
        } catch (error) {
            console.error('Error initializing layer D3 visualization:', error);
        }
    }

    /**
     * Clear all layer nodes and links
     */
    clearLayerAll(): void {
        if (!this.layerModalNode) {
            return;
        }

        this.openDeleteConfirmation('layer-clear-all');
    }

    /**
     * Delete selected layer nodes
     */
    deleteSelectedLayerNodes(): void {
        if (this.selectedLayerNodeIds.size === 0) return;
        this.openDeleteConfirmation('layer-nodes');
    }

    /**
     * Center layer view
     */
    centerLayerView(): void {
        if (this.layerD3Service) {
            this.layerD3Service.centerView(undefined, undefined, this.layerGraphContainer?.nativeElement);
        }
    }

    /**
     * Handle layer drag start
     */
    onLayerDragStart(event: DragEvent, type: string): void {
        if (event.dataTransfer) {
            event.dataTransfer.setData('componentType', type);
            event.dataTransfer.effectAllowed = 'copy';
        }
    }

    /**
     * Allow layer drop
     */
    allowLayerDrop(event: DragEvent): void {
        event.preventDefault();
    }

    /**
     * Handle layer drop
     */
    onLayerDrop(event: DragEvent): void {
        event.preventDefault();
        const componentType = event.dataTransfer?.getData('componentType');
        if (!componentType || !this.layerSvgElement?.nativeElement) return;

        const rect = this.layerSvgElement.nativeElement.getBoundingClientRect();
        const layerD3Elements = this.layerD3Service?.getD3Elements();
        if (!layerD3Elements) return;

        const transform = d3.zoomTransform(layerD3Elements.svg.node());
        const mouseX = event.clientX - rect.left;
        const mouseY = event.clientY - rect.top;

        // Convert to local coordinates
        const x = (mouseX - transform.x) / transform.k;
        const y = (mouseY - transform.y) / transform.k;

        // Define default dimensions based on component type
        let nodeWidth = 150;
        let nodeHeight = 50;

        if (componentType === 'controller') {
            nodeWidth = 400; // Default collapsed width - consistent with collapse logic
            nodeHeight = 50; // Default collapsed height
        } else if (componentType === 'process') {
            nodeWidth = 450; // 3x wider than default (150 * 3)
            nodeHeight = 50;
        }

        // Get current project ID from route
        this.activatedRoute.paramMap.pipe(first()).subscribe((paramMap) => {
            const projectId = paramMap.get('projectId');
            if (!projectId) return;

            const currentProjectId = parseInt(projectId, 10);
            if (isNaN(currentProjectId)) return;

            const node: ExtendedNode = {
                id: `layer-node-${crypto.randomUUID()}`,
                type: componentType as any,
                name: `New ${componentType}`,
                x: x - nodeWidth / 2,
                y: y - nodeHeight / 2,
                projectId: currentProjectId,
                width: nodeWidth,
                height: nodeHeight,
            };

            if (componentType === 'controller') {
                node.collapsed = true; // Default to collapsed
                node.processVariables = [];
                node.controlAlgorithm = '';
                node.style = ControlStructureUtils.getDefaultStyleForType('controller') as NodeStyle;
            }

            // Add to layer nodes
            this.layerNodes.push(node);

            // Update visualization
            if (this.layerD3Service) {
                this.layerD3Service.updateGraph(this.layerNodes, this.layerLinks);
            }

            // Save to localStorage
            if (this.layerModalNode) {
                this.saveLayerData(this.layerModalNode.id);
            }

            // Open edit view after a short delay
            setTimeout(() => this.openEditViewForNode(node), 100);
        });
    }

    // =============================================================================
    // LAYER EVENT HANDLERS
    // =============================================================================

    private handleLayerNodeClick(event: MouseEvent, node: ExtendedNode): void {
        // Handle layer node selection
        if (event.shiftKey) {
            if (this.selectedLayerNodeIds.has(node.id)) {
                this.selectedLayerNodeIds.delete(node.id);
            } else {
                this.selectedLayerNodeIds.add(node.id);
            }
        } else {
            this.selectedLayerNodeIds = new Set([node.id]);
        }
    }

    private handleLayerNodeDoubleClick(_event: MouseEvent, node: ExtendedNode): void {
        // Find the node in layer nodes and open edit view
        const layerNode = this.layerNodes.find((n) => n.id === node.id);
        if (layerNode) {
            this.openEditViewForNode(layerNode);
        }
    }

    private handleLayerConnectionStart(
        sourceNode: ExtendedNode,
        targetNode: ExtendedNode,
        sourcePoint: ConnectionPoint,
        targetPoint: ConnectionPoint,
    ): void {
        // Validate the connection before proceeding
        if (!this.isValidConnection(sourceNode, targetNode)) {
            // Show error toast for invalid connection
            this.store.dispatch(
                ControlStructureActions.showToast({
                    message: 'Invalid Connection',
                    toastType: 'error',
                }),
            );
            return;
        }

        // Store the connection points for later use
        this.pendingLayerSourcePoint = sourcePoint;
        this.pendingLayerTargetPoint = targetPoint;

        // Open the connection modal
        this.openConnectionModal(sourceNode, targetNode);
    }

    private handleLayerNodePositionUpdate(nodeId: string, x: number, y: number): void {
        // Update node position in layer nodes
        const node = this.layerNodes.find((n) => n.id === nodeId);
        if (node) {
            node.x = x;
            node.y = y;

            // Save to localStorage
            if (this.layerModalNode) {
                this.saveLayerData(this.layerModalNode.id);
            }
        }
    }

    private handleLayerNodeDimensionsUpdate(nodeId: string, width: number, height: number): void {
        // Update node dimensions in layer nodes
        const node = this.layerNodes.find((n) => n.id === nodeId);
        if (node) {
            node.width = width;
            node.height = height;

            // Save to localStorage
            if (this.layerModalNode) {
                this.saveLayerData(this.layerModalNode.id);
            }
        }
    }

    private handleLayerSelectionChange(selectedIds: Set<string>): void {
        this.selectedLayerNodeIds = new Set(selectedIds);
    }

    /**
     * Handle layer edge selection changes
     */
    private handleLayerEdgeSelectionChange(_selectedEdgeIds: Set<string>): void {
        // Store layer edge selection for potential future operations
    }

    /**
     * Handle layer edge target change
     */
    private handleLayerEdgeTargetChange(
        edgeId: string,
        newTargetNodeId: string,
        newTargetPoint: ConnectionPoint,
    ): void {
        const linkIndex = this.layerLinks.findIndex((link) => link.id === edgeId);
        if (linkIndex !== -1) {
            this.layerLinks[linkIndex] = {
                ...this.layerLinks[linkIndex],
                target: newTargetNodeId,
                targetPoint: newTargetPoint,
            };

            // Update layer visualization
            if (this.layerD3Service) {
                this.layerD3Service.updateGraph(this.layerNodes, this.layerLinks);
            }

            // Save to layer localStorage
            if (this.layerModalNode) {
                this.saveLayerData(this.layerModalNode.id);
            }
        }
    }

    /**
     * Handle layer edge source change
     */
    private handleLayerEdgeSourceChange(
        edgeId: string,
        newSourceNodeId: string,
        newSourcePoint: ConnectionPoint,
    ): void {
        const linkIndex = this.layerLinks.findIndex((link) => link.id === edgeId);
        if (linkIndex !== -1) {
            this.layerLinks[linkIndex] = {
                ...this.layerLinks[linkIndex],
                source: newSourceNodeId,
                sourcePoint: newSourcePoint,
            };

            // Update layer visualization
            if (this.layerD3Service) {
                this.layerD3Service.updateGraph(this.layerNodes, this.layerLinks);
            }

            // Save to layer localStorage
            if (this.layerModalNode) {
                this.saveLayerData(this.layerModalNode.id);
            }
        }
    }

    /**
     * Handle layer edge route change
     */
    private handleLayerEdgeRouteChange(edgeId: string, newRoute: { x: number; y: number }[]): void {
        const linkIndex = this.layerLinks.findIndex((link) => link.id === edgeId);
        if (linkIndex !== -1) {
            this.layerLinks[linkIndex] = {
                ...this.layerLinks[linkIndex],
                route: newRoute,
            };

            // Update layer visualization
            if (this.layerD3Service) {
                this.layerD3Service.updateGraph(this.layerNodes, this.layerLinks);
            }

            // Save to layer localStorage
            if (this.layerModalNode) {
                this.saveLayerData(this.layerModalNode.id);
            }
        }
    }

    private createLayerConnection(sourceNode: ExtendedNode, targetNode: ExtendedNode): void {
        const sourcePoint = this.pendingLayerSourcePoint;
        const targetPoint = this.pendingLayerTargetPoint;

        // Create forward connection
        const forwardLink: Link = {
            id: `layer-link-${crypto.randomUUID()}`,
            source: sourceNode.id,
            target: targetNode.id,
            type: this.newConnectionType,
            label: this.newConnectionLabel,
            sourcePoint,
            targetPoint,
        };

        this.layerLinks.push(forwardLink);

        // Create reverse connection if bidirectional
        if (this.isBidirectional) {
            const reverseLink: Link = {
                id: `layer-link-${crypto.randomUUID()}`,
                source: targetNode.id,
                target: sourceNode.id,
                type: this.newConnectionType,
                label: this.newConnectionLabel,
                sourcePoint: targetPoint,
                targetPoint: sourcePoint,
            };
            this.layerLinks.push(reverseLink);
        }

        // Update layer visualization
        if (this.layerD3Service) {
            this.layerD3Service.updateGraph(this.layerNodes, this.layerLinks);
        }

        // Save to layer localStorage
        if (this.layerModalNode) {
            this.saveLayerData(this.layerModalNode.id);
        }

        // Clear the stored connection points
        this.pendingLayerSourcePoint = undefined;
        this.pendingLayerTargetPoint = undefined;
    }

    private createMainConnection(sourceNode: ExtendedNode, targetNode: ExtendedNode): void {
        const sourcePoint = (this as any)._pendingSourcePoint;
        const targetPoint = (this as any)._pendingTargetPoint;

        // Create forward connection
        const forwardLink: Link = {
            id: `link-${crypto.randomUUID()}`,
            source: sourceNode.id,
            target: targetNode.id,
            type: this.newConnectionType,
            label: this.newConnectionLabel,
            sourcePoint,
            targetPoint,
        };

        this.store.dispatch(ControlStructureActions.addLink({ link: forwardLink }));

        // Create reverse connection if bidirectional
        if (this.isBidirectional) {
            const reverseLink: Link = {
                id: `link-${crypto.randomUUID()}`,
                source: targetNode.id,
                target: sourceNode.id,
                type: this.newConnectionType,
                label: this.newConnectionLabel,
                sourcePoint: targetPoint,
                targetPoint: sourcePoint,
            };
            this.store.dispatch(ControlStructureActions.addLink({ link: reverseLink }));
        }

        // Clear the stored connection points
        (this as any)._pendingSourcePoint = undefined;
        (this as any)._pendingTargetPoint = undefined;

        this.stateService.saveManually();
    }

    private handleToggleNodeCollapse(nodeId: string): void {
        // Toggle the collapse state
        this.store.dispatch(ControlStructureActions.toggleNodeCollapse({ id: nodeId }));

        // Wait for the state update to complete, then recalculate dimensions
        setTimeout(() => {
            this.nodes$.pipe(first()).subscribe((nodes) => {
                const node = nodes.find((n) => n.id === nodeId);

                if (node && node.type === 'controller') {
                    // Check if this is a group node
                    const isGroupNode = node.name && node.name.toLowerCase().includes('group');

                    if (!isGroupNode) {
                        // Calculate dimensions based on the CURRENT collapse state (after toggle)
                        const isCollapsed = node.collapsed !== false; // Default to true (collapsed)

                        let newDimensions;
                        if (isCollapsed) {
                            // Collapsed: use reasonable fixed dimensions
                            newDimensions = {
                                width: 400, // Fixed collapsed width - reasonable size
                                height: 50, // Fixed collapsed height
                            };
                        } else {
                            // Expanded: force recalculation of dimensions based on content
                            // Temporarily remove existing dimensions to force recalculation
                            const nodeForCalculation = { ...node, width: undefined, height: undefined };
                            newDimensions = ControlStructureUtils.calculateNodeDimensions(
                                nodeForCalculation,
                                this.d3Elements?.svg,
                            );
                        }

                        // Update dimensions in store
                        this.store.dispatch(
                            ControlStructureActions.updateNodeDimensions({
                                id: nodeId,
                                width: newDimensions.width,
                                height: newDimensions.height,
                            }),
                        );

                        // Force immediate visual update
                        setTimeout(() => {
                            this.nodes$.pipe(first()).subscribe((updatedNodes) => {
                                this.links$.pipe(first()).subscribe((updatedLinks) => {
                                    if (this.d3Elements) {
                                        this.d3Service.updateGraph(updatedNodes, updatedLinks);
                                    }
                                });
                            });
                        }, 0);
                    }
                }
            });
        }, 0);

        // Save to localStorage after collapse/expand
        setTimeout(() => this.saveToLocalStorageNow(), 100);
    }

    /**
     * Handle edge target change
     */
    private handleEdgeTargetChange(edgeId: string, newTargetNodeId: string, newTargetPoint: ConnectionPoint): void {
        this.store.dispatch(
            ControlStructureActions.updateEdgeTarget({
                edgeId,
                newTargetNodeId,
                newTargetPoint,
            }),
        );
        // Save to localStorage after edge target change
        setTimeout(() => this.saveToLocalStorageNow(), 100);
    }

    /**
     * Handle edge source change
     */
    private handleEdgeSourceChange(edgeId: string, newSourceNodeId: string, newSourcePoint: ConnectionPoint): void {
        this.store.dispatch(
            ControlStructureActions.updateEdgeSource({
                edgeId,
                newSourceNodeId,
                newSourcePoint,
            }),
        );
        // Save to localStorage after edge source change
        setTimeout(() => this.saveToLocalStorageNow(), 100);
    }

    /**
     * Handle edge route change
     */
    private handleEdgeRouteChange(edgeId: string, newRoute: { x: number; y: number }[]): void {
        this.store.dispatch(
            ControlStructureActions.updateEdgeRoute({
                edgeId,
                route: newRoute,
            }),
        );
        // Save to localStorage after edge route change
        setTimeout(() => this.saveToLocalStorageNow(), 100);
    }

    /**
     * Undo the last action
     */
    undo(): void {
        this.store.dispatch(ControlStructureActions.undo());
    }

    /**
     * Redo the last undone action
     */
    redo(): void {
        this.store.dispatch(ControlStructureActions.redo());
    }

    /**
     * Check if undo is available
     */
    canUndo(): boolean {
        return this.undoRedoService.canUndo();
    }

    /**
     * Check if redo is available
     */
    canRedo(): boolean {
        return this.undoRedoService.canRedo();
    }

    // Copy/Paste functionality
    copySelectedNodes(): void {
        const selectedIds = this.d3Service.getSelectedNodeIds();
        if (selectedIds.size === 0) {
            this.store.dispatch(
                ControlStructureActions.showToast({
                    message: 'No nodes selected to copy',
                    toastType: 'info',
                }),
            );
            return;
        }

        this.nodes$.pipe(first()).subscribe((nodes) => {
            this.copiedNodes = nodes.filter((node) => selectedIds.has(node.id));
            this.store.dispatch(
                ControlStructureActions.showToast({
                    message: `Copied ${this.copiedNodes.length} node(s)`,
                    toastType: 'success',
                }),
            );
        });
    }

    pasteNodes(): void {
        if (this.copiedNodes.length === 0) {
            this.store.dispatch(
                ControlStructureActions.showToast({
                    message: 'No nodes to paste',
                    toastType: 'info',
                }),
            );
            return;
        }

        // Get current project ID
        this.activatedRoute.paramMap.pipe(first()).subscribe((paramMap) => {
            const projectId = paramMap.get('projectId');
            if (!projectId) return;

            const currentProjectId = parseInt(projectId, 10);
            if (isNaN(currentProjectId)) return;

            // Create new nodes with unique IDs and offset positions
            const pastedNodes: ExtendedNode[] = this.copiedNodes.map((originalNode, index) => {
                const offset = index * 20; // Offset each pasted node
                return {
                    ...originalNode,
                    id: `node-${crypto.randomUUID()}`, // Generate unique ID
                    name: `${originalNode.name} (Copy)`,
                    x: (originalNode.x || 0) + 50 + offset, // Offset position
                    y: (originalNode.y || 0) + 50 + offset,
                    projectId: currentProjectId, // Ensure correct project ID
                };
            });

            // Add the new nodes to the store
            pastedNodes.forEach((node) => {
                this.store.dispatch(ControlStructureActions.addNode({ node }));
            });

            this.store.dispatch(
                ControlStructureActions.showToast({
                    message: `Pasted ${pastedNodes.length} node(s)`,
                    toastType: 'success',
                }),
            );

            // Save state after pasting
            setTimeout(() => this.stateService.saveManually(), 200);
        });
    }
}
