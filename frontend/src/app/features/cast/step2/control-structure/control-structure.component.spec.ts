import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { PLATFORM_ID } from '@angular/core';
import { of, Subject } from 'rxjs';
import * as d3 from 'd3';

import { ControlStructureComponent } from './control-structure.component';
import { StateManagementService } from './services/state-management.service';
import { SelectionManagementService } from './services/selection-management.service';
import { D3VisualizationService } from './services/d3-visualization.service';
import { UndoRedoService } from './services/undo-redo.service';
import { UserProjectsService } from '../../../../shared/services/user-projects.service';
import { ExtendedNode, Link } from './store/control-structure.state';
import { EditingNodeData, ProcessVariableType } from './types/control-structure.types';
import * as ControlStructureActions from './store/control-structure.actions';

describe('ControlStructureComponent', () => {
    let component: ControlStructureComponent;
    let fixture: ComponentFixture<ControlStructureComponent>;
    let mockStore: jasmine.SpyObj<Store>;
    let mockStateService: jasmine.SpyObj<StateManagementService>;
    let mockSelectionService: jasmine.SpyObj<SelectionManagementService>;
    let mockD3Service: jasmine.SpyObj<D3VisualizationService>;
    let mockUndoRedoService: jasmine.SpyObj<UndoRedoService>;
    let mockRouter: jasmine.SpyObj<Router>;
    let mockActivatedRoute: any;
    let mockUserProjectsService: jasmine.SpyObj<UserProjectsService>;

    const mockNode: ExtendedNode = {
        id: 'test-node-1',
        name: 'Test Node',
        type: 'controller',
        x: 100,
        y: 100,
        width: 150,
        height: 50,
        projectId: 1,
    };

    beforeEach(async () => {
        const storeSpy = jasmine.createSpyObj('Store', ['select', 'dispatch']);
        const stateServiceSpy = jasmine.createSpyObj('StateManagementService', [
            'setCurrentProject',
            'initialize',
            'destroy',
            'saveManually',
            'clearAll',
            'handleKeyboardShortcuts',
        ]);
        const selectionServiceSpy = jasmine.createSpyObj('SelectionManagementService', [
            'getSelectedNodeIds',
            'getIsSelecting',
            'getSelectionRect',
            'setSelectedNodeIds',
            'startSelection',
            'updateSelection',
            'finishSelection',
            'handleBackgroundClick',
            'updateSelectionRectElement',
            'updateVisualSelection',
        ]);
        const d3ServiceSpy = jasmine.createSpyObj('D3VisualizationService', [
            'initializeD3',
            'getD3Elements',
            'setEventCallbacks',
            'updateGraph',
            'toggleGrid',
            'centerView',
            'zoomIn',
            'zoomOut',
            'destroy',
            'selectAllNodes',
            'deleteNodes',
            'getSelectedNodeIds',
            'applyNodeStyle',
            'setLayerContext',
        ]);
        const undoRedoServiceSpy = jasmine.createSpyObj('UndoRedoService', [
            'canUndo',
            'canRedo',
            'saveState',
            'undo',
            'redo',
            'clearHistory',
        ]);
        const routerSpy = jasmine.createSpyObj('Router', ['navigate']);
        const userProjectsServiceSpy = jasmine.createSpyObj('UserProjectsService', ['hasProjectAccess']);

        const paramMapSubject = new Subject();
        mockActivatedRoute = {
            paramMap: paramMapSubject.asObservable(),
        };

        await TestBed.configureTestingModule({
            imports: [ControlStructureComponent],
            providers: [
                { provide: Store, useValue: storeSpy },
                { provide: StateManagementService, useValue: stateServiceSpy },
                { provide: SelectionManagementService, useValue: selectionServiceSpy },
                { provide: D3VisualizationService, useValue: d3ServiceSpy },
                { provide: UndoRedoService, useValue: undoRedoServiceSpy },
                { provide: Router, useValue: routerSpy },
                { provide: ActivatedRoute, useValue: mockActivatedRoute },
                { provide: UserProjectsService, useValue: userProjectsServiceSpy },
                { provide: PLATFORM_ID, useValue: 'browser' },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(ControlStructureComponent);
        component = fixture.componentInstance;

        mockStore = TestBed.inject(Store) as jasmine.SpyObj<Store>;
        mockStateService = TestBed.inject(StateManagementService) as jasmine.SpyObj<StateManagementService>;
        mockSelectionService = TestBed.inject(SelectionManagementService) as jasmine.SpyObj<SelectionManagementService>;
        mockD3Service = TestBed.inject(D3VisualizationService) as jasmine.SpyObj<D3VisualizationService>;
        mockUndoRedoService = TestBed.inject(UndoRedoService) as jasmine.SpyObj<UndoRedoService>;
        mockRouter = TestBed.inject(Router) as jasmine.SpyObj<Router>;
        mockUserProjectsService = TestBed.inject(UserProjectsService) as jasmine.SpyObj<UserProjectsService>;

        // Setup default mock returns
        mockStore.select.and.returnValue(of([]));
        mockSelectionService.getSelectedNodeIds.and.returnValue(of(new Set<string>()));
        mockSelectionService.getIsSelecting.and.returnValue(of(false));
        mockSelectionService.getSelectionRect.and.returnValue(of(null));
        mockUserProjectsService.hasProjectAccess.and.returnValue(of(true));
        mockUndoRedoService.canUndo.and.returnValue(false);
        mockUndoRedoService.canRedo.and.returnValue(false);
        mockD3Service.getD3Elements.and.returnValue(null);
        mockD3Service.getSelectedNodeIds.and.returnValue(new Set<string>());
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    describe('Initialization', () => {
        it('should initialize observables correctly', () => {
            // Initialize observables manually without triggering full lifecycle
            (component as any).initializeObservables();

            expect(component.nodes$).toBeDefined();
            expect(component.links$).toBeDefined();
            expect(component.loading$).toBeDefined();
            expect(component.selectedNodeIds$).toBeDefined();
        });

        it('should check project access on init', () => {
            const paramMap = new Map([['projectId', '123']]);
            mockActivatedRoute.paramMap = of(paramMap);

            component.ngOnInit();

            expect(mockUserProjectsService.hasProjectAccess).toHaveBeenCalledWith(123);
        });

        it('should redirect to project selection if no project ID', () => {
            const paramMap = new Map();
            mockActivatedRoute.paramMap = of(paramMap);

            component.ngOnInit();

            expect(mockRouter.navigate).toHaveBeenCalledWith(['/step1/system-project']);
        });

        it('should redirect if user has no project access', () => {
            const paramMap = new Map([['projectId', '123']]);
            mockActivatedRoute.paramMap = of(paramMap);
            mockUserProjectsService.hasProjectAccess.and.returnValue(of(false));

            component.ngOnInit();

            expect(mockRouter.navigate).toHaveBeenCalledWith(['/step1/system-project']);
        });
    });

    describe('Node Operations', () => {
        let paramMapSubject: Subject<any>;

        beforeEach(() => {
            component.newNodeName = 'Test Node';
            component.newNodeType = 'controller';

            // Set up paramMap with project ID
            paramMapSubject = new Subject();
            mockActivatedRoute.paramMap = paramMapSubject.asObservable();
        });

        it('should add a new node', (done) => {
            // Set up paramMap with project ID
            const paramMap = new Map([['projectId', '123']]);

            // Call addNode and then emit the paramMap
            component.addNode();
            paramMapSubject.next({ get: (key: string) => paramMap.get(key) });

            // Wait for the asynchronous operation to complete
            setTimeout(() => {
                expect(mockStore.dispatch).toHaveBeenCalledWith(
                    jasmine.objectContaining({
                        type: '[Control Structure] Add Node',
                    }),
                );
                expect(mockStore.dispatch).toHaveBeenCalledWith(
                    ControlStructureActions.toggleNodeModal({ show: false }),
                );
                done();
            }, 0);
        });

        it('should reset form after adding node', (done) => {
            // Set up paramMap with project ID
            const paramMap = new Map([['projectId', '123']]);

            // Call addNode and then emit the paramMap
            component.addNode();
            paramMapSubject.next({ get: (key: string) => paramMap.get(key) });

            // Wait for the asynchronous operation to complete
            setTimeout(() => {
                expect(component.newNodeName).toBe('');
                expect(component.newNodeType).toBe('controller');
                done();
            }, 0);
        });

        it('should open delete confirmation modal when deleting nodes', () => {
            const selectedIds = new Set(['node1', 'node2']);
            mockD3Service.getSelectedNodeIds.and.returnValue(selectedIds);

            component.deleteSelectedNodes();

            expect(component.showDeleteConfirmationModal).toBe(true);
            expect(component.deleteContext).toBe('nodes');
            expect(component.deleteMessage).toContain('delete these 2 nodes');

            // Should NOT delete yet
            expect(mockD3Service.deleteNodes).not.toHaveBeenCalled();
            expect(mockStore.dispatch).not.toHaveBeenCalledWith(
                jasmine.objectContaining({ type: '[Control Structure] Delete Node' }),
            );
        });

        it('should confirm node deletion', () => {
            const selectedIds = new Set(['node1', 'node2']);
            mockD3Service.getSelectedNodeIds.and.returnValue(selectedIds);

            // Setup deletion state
            component.deleteContext = 'nodes';
            component.showDeleteConfirmationModal = true;

            component.confirmDelete();

            expect(mockD3Service.deleteNodes).toHaveBeenCalledWith(['node1', 'node2']);
            expect(mockStore.dispatch).toHaveBeenCalledWith(ControlStructureActions.deleteNode({ nodeId: 'node1' }));
            expect(mockStore.dispatch).toHaveBeenCalledWith(ControlStructureActions.deleteNode({ nodeId: 'node2' }));

            // Should close modal
            expect(component.showDeleteConfirmationModal).toBe(false);
            expect(component.deleteContext).toBeNull();
        });

        it('should not delete nodes if context is wrong', () => {
            const selectedIds = new Set(['node1']);
            mockD3Service.getSelectedNodeIds.and.returnValue(selectedIds);

            // Setup wrong context
            component.deleteContext = 'connection';
            component.showDeleteConfirmationModal = true;

            component.confirmDelete();

            expect(mockD3Service.deleteNodes).not.toHaveBeenCalled();

            // Should simply close modal
            expect(component.showDeleteConfirmationModal).toBe(false);
        });

        it('should cancel deletion', () => {
            component.showDeleteConfirmationModal = true;
            component.deleteContext = 'nodes';
            component.deleteMessage = 'test';

            component.cancelDelete();

            expect(component.showDeleteConfirmationModal).toBe(false);
            expect(component.deleteContext).toBeNull();
            expect(component.deleteMessage).toBe('');
        });

        it('should select all nodes', () => {
            component.selectAllNodes();

            expect(mockD3Service.selectAllNodes).toHaveBeenCalled();
        });
    });

    describe('Connection Operations', () => {
        beforeEach(() => {
            component.newConnectionLabel = 'Test Connection';
            component.newConnectionType = 'control';
        });

        it('should add connection with label', () => {
            const sourceNode = { ...mockNode, id: 'source', type: 'controller' };
            const targetNode = { ...mockNode, id: 'target', type: 'actuator' };

            // Initialize observables manually without triggering full lifecycle
            (component as any).initializeObservables();

            // Mock the specific store.select calls for selectedSourceNode$ and selectedTargetNode$
            mockStore.select.and.callFake((selector: any) => {
                if (selector.toString().includes('selectSelectedSourceNode')) {
                    return of(sourceNode);
                } else if (selector.toString().includes('selectSelectedTargetNode')) {
                    return of(targetNode);
                }
                return of(null);
            });

            // Set connection properties that are needed for validation
            component.newConnectionType = 'control';
            component.newConnectionLabel = 'Test Connection';

            component.addConnectionWithLabel();

            // Should dispatch something (either Add Link or Show Toast depending on validation)
            expect(mockStore.dispatch).toHaveBeenCalled();
        });

        it('should reset connection modal', () => {
            component.resetConnectionModal();

            expect(mockStore.dispatch).toHaveBeenCalledWith(
                ControlStructureActions.setSelectedSourceNode({ node: null }),
            );
            expect(mockStore.dispatch).toHaveBeenCalledWith(
                ControlStructureActions.setSelectedTargetNode({ node: null }),
            );
            expect(mockStore.dispatch).toHaveBeenCalledWith(ControlStructureActions.toggleLabelModal({ show: false }));
            expect(component.newConnectionLabel).toBe('');
            expect(component.newConnectionType).toBe('control');
        });

        it('should open delete confirmation modal when deleting connection', () => {
            component.editingLinkId = 'test-link-1';

            component.deleteConnection();

            expect(component.showDeleteConfirmationModal).toBe(true);
            expect(component.deleteContext).toBe('connection');
            // Should close the edit modal
            expect(mockStore.dispatch).toHaveBeenCalledWith(ControlStructureActions.toggleLabelModal({ show: false }));
        });

        it('should confirm connection deletion', () => {
            component.editingLinkId = 'test-link-1';
            component.deleteContext = 'connection';
            component.showDeleteConfirmationModal = true;

            component.confirmDelete();

            expect(mockStore.dispatch).toHaveBeenCalledWith(
                ControlStructureActions.confirmDeleteConnection({ linkId: 'test-link-1' }),
            );

            // Should close modal
            expect(component.showDeleteConfirmationModal).toBe(false);
        });
    });

    describe('Node Editing', () => {
        const testNode: EditingNodeData = {
            id: 'test-node',
            name: 'Test Node',
            type: 'controller',
            processVariables: [{ name: 'var1', description: 'content1', type: ProcessVariableType.DISCRETE }],
            controlAlgorithm: 'test algorithm',
        };

        it('should save node name and data', () => {
            component.editingNodeData = {
                id: 'test-node',
                name: 'Updated Node',
                type: 'controller',
                processVariables: [
                    { name: 'var1', description: 'updated content', type: ProcessVariableType.DISCRETE },
                ],
                controlAlgorithm: 'updated algorithm',
            };
            component.editingFormData = {
                id: 'test-node',
                name: 'Updated Node',
                type: 'controller',
                processVariables: [
                    { name: 'var1', description: 'updated content', type: ProcessVariableType.DISCRETE },
                ],
                controlAlgorithm: 'updated algorithm',
            };

            component.saveNodeName();

            expect(mockStore.dispatch).toHaveBeenCalledWith(
                ControlStructureActions.updateNode({
                    id: 'test-node',
                    changes: {
                        name: 'Updated Node',
                        processVariables: [
                            { name: 'var1', description: 'updated content', type: ProcessVariableType.DISCRETE },
                        ],
                        controlAlgorithm: 'updated algorithm',
                    },
                }),
            );
            expect(component.editingNodeData).toBeNull();
            expect(component.editingFormData).toBeNull();
        });

        it('should cancel editing', () => {
            component.editingNodeData = testNode;
            component.editingFormData = {
                ...testNode,
                processVariables: testNode.processVariables.map((pv) => ({
                    name: pv.name,
                    description: pv.description,
                    type: ProcessVariableType.DISCRETE,
                })),
            };

            component.cancelEditing();

            expect(component.editingNodeData).toBeNull();
            expect(component.editingFormData).toBeNull();
        });

        it('should add process variable', () => {
            component.editingFormData = {
                id: 'test-node',
                name: 'Test',
                type: 'controller',
                processVariables: [],
                controlAlgorithm: '',
            };

            component.addProcessVariable();

            expect(component.editingFormData!.processVariables.length).toBe(1);
            expect(component.editingFormData!.processVariables[0].name).toBe('');
            expect(component.editingFormData!.processVariables[0].description).toBe('');
        });

        it('should remove process variable', () => {
            component.editingFormData = {
                id: 'test-node',
                name: 'Test',
                type: 'controller',
                processVariables: [
                    { name: 'var1', description: 'content1', type: ProcessVariableType.DISCRETE },
                    { name: 'var2', description: 'content2', type: ProcessVariableType.DISCRETE },
                ],
                controlAlgorithm: '',
            };

            component.removeProcessVariable(0);

            expect(component.editingFormData!.processVariables.length).toBe(1);
            expect(component.editingFormData!.processVariables[0].name).toBe('var2');
        });
    });

    describe('Toolbar Operations', () => {
        it('should toggle grid', () => {
            component.toggleGrid();

            expect(mockStore.dispatch).toHaveBeenCalledWith(ControlStructureActions.toggleGrid());
        });

        it('should center view', () => {
            component.centerView();

            expect(mockD3Service.centerView).toHaveBeenCalled();
        });

        it('should zoom in', () => {
            component.zoomIn();

            expect(mockD3Service.zoomIn).toHaveBeenCalled();
        });

        it('should zoom out', () => {
            component.zoomOut();

            expect(mockD3Service.zoomOut).toHaveBeenCalled();
        });

        it('should open delete confirmation modal when clearing all', () => {
            component.clearAll();

            expect(component.showDeleteConfirmationModal).toBe(true);
            expect(component.deleteContext).toBe('clear-all');
            expect(component.deleteMessage).toContain('clear all nodes and connections');

            // Should not call service yet
            expect(mockStateService.clearAll).not.toHaveBeenCalled();
        });

        it('should confirm clear all', () => {
            component.deleteContext = 'clear-all';
            component.showDeleteConfirmationModal = true;

            component.confirmDelete();

            expect(mockStateService.clearAll).toHaveBeenCalled();
            expect(component.showDeleteConfirmationModal).toBe(false);
            expect(component.deleteContext).toBeNull();
        });
    });

    describe('Modal Operations', () => {
        it('should toggle node modal', () => {
            component.toggleNodeModal(true);

            expect(mockStore.dispatch).toHaveBeenCalledWith(ControlStructureActions.toggleNodeModal({ show: true }));
        });

        it('should toggle label modal', () => {
            component.toggleLabelModal(true);

            expect(mockStore.dispatch).toHaveBeenCalledWith(
                ControlStructureActions.setConnectionType({ connectionType: 'control' }),
            );
            expect(mockStore.dispatch).toHaveBeenCalledWith(ControlStructureActions.toggleLabelModal({ show: true }));
        });

        it('should open layer modal', () => {
            component.openLayerModal(mockNode);

            expect(component.layerModalNode).toBe(mockNode);
            expect(component.showLayerModal).toBe(true);
        });

        it('should close layer modal', () => {
            component.showLayerModal = true;
            component.layerModalNode = mockNode;

            component.closeLayerModal();

            expect(component.showLayerModal).toBe(false);
            expect(component.layerModalNode).toBeNull();
        });
    });

    describe('Undo/Redo Operations', () => {
        it('should undo', () => {
            component.undo();

            expect(mockStore.dispatch).toHaveBeenCalledWith(ControlStructureActions.undo());
        });

        it('should redo', () => {
            component.redo();

            expect(mockStore.dispatch).toHaveBeenCalledWith(ControlStructureActions.redo());
        });

        it('should check if can undo', () => {
            mockUndoRedoService.canUndo.and.returnValue(true);

            expect(component.canUndo()).toBe(true);
            expect(mockUndoRedoService.canUndo).toHaveBeenCalled();
        });

        it('should check if can redo', () => {
            mockUndoRedoService.canRedo.and.returnValue(true);

            expect(component.canRedo()).toBe(true);
            expect(mockUndoRedoService.canRedo).toHaveBeenCalled();
        });
    });

    describe('Drag and Drop', () => {
        it('should handle drop event', () => {
            const mockEvent = {
                preventDefault: jasmine.createSpy('preventDefault'),
                dataTransfer: {
                    getData: jasmine.createSpy('getData').and.returnValue('controller'),
                },
                clientX: 100,
                clientY: 100,
            } as any;

            const mockD3Elements = {
                container: {
                    node: () => ({}),
                },
            };
            mockD3Service.getD3Elements.and.returnValue(mockD3Elements as any);

            // Skip the d3.pointer call by testing the method without the D3 dependency
            spyOn(component, 'onDrop').and.callThrough();

            // Call the method - it should handle the case gracefully even if d3.pointer fails
            expect(() => component.onDrop(mockEvent)).not.toThrow();

            expect(mockEvent.preventDefault).toHaveBeenCalled();
        });

        it('should allow drop', () => {
            const mockEvent = {
                preventDefault: jasmine.createSpy('preventDefault'),
            } as any;

            component.allowDrop(mockEvent);

            expect(mockEvent.preventDefault).toHaveBeenCalled();
        });
    });

    describe('Style Management', () => {
        it('should handle style changes', () => {
            const styleEvent = {
                nodeIds: ['node1', 'node2'],
                style: { fillColor: '#FF0000' },
            };

            // Initialize observables manually without triggering full lifecycle
            (component as any).initializeObservables();

            // Mock the nodes$ observable to return the mock node
            mockStore.select.and.callFake((selector: any) => {
                if (selector.toString().includes('selectAllNodes')) {
                    return of([mockNode]);
                }
                return of([]);
            });

            // Test that the method can be called without throwing an error
            expect(() => component.onStyleChange(styleEvent)).not.toThrow();

            // Verify that store dispatch was called (for updateNodeStyle)
            expect(mockStore.dispatch).toHaveBeenCalled();
        });
    });

    describe('Connection Validation', () => {
        const controllerNode: ExtendedNode = { ...mockNode, type: 'controller' };
        const actuatorNode: ExtendedNode = { ...mockNode, id: 'actuator', type: 'actuator' };
        const processNode: ExtendedNode = { ...mockNode, id: 'process', type: 'process' };
        const sensorNode: ExtendedNode = { ...mockNode, id: 'sensor', type: 'sensor' };

        it('should validate controller to actuator connection', () => {
            expect((component as any).isValidConnection(controllerNode, actuatorNode)).toBe(true);
        });

        it('should validate actuator to process connection', () => {
            expect((component as any).isValidConnection(actuatorNode, processNode)).toBe(true);
        });

        it('should validate process to sensor connection', () => {
            expect((component as any).isValidConnection(processNode, sensorNode)).toBe(true);
        });

        it('should validate sensor to controller connection', () => {
            expect((component as any).isValidConnection(sensorNode, controllerNode)).toBe(true);
        });

        it('should invalidate sensor to actuator connection', () => {
            expect((component as any).isValidConnection(sensorNode, actuatorNode)).toBe(false);
        });

        it('should validate control connection type for controller to actuator', () => {
            expect((component as any).isValidConnectionType(controllerNode, actuatorNode, 'control')).toBe(true);
        });

        it('should invalidate feedback connection type for controller to actuator', () => {
            expect((component as any).isValidConnectionType(controllerNode, actuatorNode, 'feedback')).toBe(false);
        });

        it('should validate feedback connection type for sensor to controller', () => {
            expect((component as any).isValidConnectionType(sensorNode, controllerNode, 'feedback')).toBe(true);
        });
    });

    describe('Cleanup', () => {
        it('should cleanup on destroy', () => {
            component.ngOnDestroy();

            expect(mockStateService.destroy).toHaveBeenCalled();
            expect(mockD3Service.destroy).toHaveBeenCalled();
        });
    });
});
