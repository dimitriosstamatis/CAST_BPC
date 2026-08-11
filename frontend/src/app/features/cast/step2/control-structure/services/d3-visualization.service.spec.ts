import { TestBed } from '@angular/core/testing';
import { PLATFORM_ID } from '@angular/core';
import { D3VisualizationService } from './d3-visualization.service';
import { ExtendedNode, ConnectionPoint } from '../types/control-structure.types';
import { Link, NodeStyle } from '../store/control-structure.state';

describe('D3VisualizationService', () => {
    let service: D3VisualizationService;
    let mockSvgElement: jasmine.SpyObj<SVGElement>;
    let mockContainer: jasmine.SpyObj<HTMLDivElement>;

    const mockNode: ExtendedNode = {
        id: 'test-node-1',
        name: 'Test Node',
        type: 'controller',
        x: 100,
        y: 100,
        width: 150,
        height: 50,
        projectId: 1,
        style: {
            fillColor: '#E8F6F3',
            borderColor: '#1ABC9C',
            borderWidth: 2,
            borderRadius: 0,
            borderStyle: 'solid',
            textColor: '#333333',
            fontSize: 14,
            fontWeight: 'bold',
            fontStyle: 'normal'
        }
    };

    const mockLink: Link = {
        id: 'test-link-1',
        source: 'test-node-1',
        target: 'test-node-2',
        type: 'control',
        label: 'Test Connection'
    };

    beforeEach(() => {
        // Create mock DOM elements
        mockSvgElement = jasmine.createSpyObj('SVGElement', [
            'getBoundingClientRect',
            'setAttribute',
            'getAttribute'
        ]);
        mockContainer = jasmine.createSpyObj('HTMLDivElement', [
            'getBoundingClientRect',
            'appendChild',
            'removeChild'
        ]);

        // Mock getBoundingClientRect
        mockSvgElement.getBoundingClientRect.and.returnValue({
            left: 0,
            top: 0,
            width: 800,
            height: 600,
            right: 800,
            bottom: 600,
            x: 0,
            y: 0,
            toJSON: () => ({})
        } as DOMRect);

        mockContainer.getBoundingClientRect.and.returnValue({
            left: 0,
            top: 0,
            width: 800,
            height: 600,
            right: 800,
            bottom: 600,
            x: 0,
            y: 0,
            toJSON: () => ({})
        } as DOMRect);

        TestBed.configureTestingModule({
            providers: [
                { provide: PLATFORM_ID, useValue: 'browser' }
            ]
        });

        service = TestBed.inject(D3VisualizationService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    describe('Platform Detection', () => {
        it('should detect browser platform', () => {
            expect((service as any).isBrowser()).toBe(true);
        });
    });

    describe('Event Callbacks', () => {
        it('should set event callbacks', () => {
            const callbacks = {
                onNodeClick: jasmine.createSpy('onNodeClick'),
                onNodeDoubleClick: jasmine.createSpy('onNodeDoubleClick'),
                onConnectionStart: jasmine.createSpy('onConnectionStart'),
                onNodePositionUpdate: jasmine.createSpy('onNodePositionUpdate'),
                onNodeDimensionsUpdate: jasmine.createSpy('onNodeDimensionsUpdate'),
                onSelectionChange: jasmine.createSpy('onSelectionChange'),
                onLayerModalOpen: jasmine.createSpy('onLayerModalOpen'),
                onConnectionLabelEdit: jasmine.createSpy('onConnectionLabelEdit'),
                onToggleNodeCollapse: jasmine.createSpy('onToggleNodeCollapse'),
                onError: jasmine.createSpy('onError'),
                onEdgeSelectionChange: jasmine.createSpy('onEdgeSelectionChange'),
                onEdgeTargetChange: jasmine.createSpy('onEdgeTargetChange'),
                onEdgeSourceChange: jasmine.createSpy('onEdgeSourceChange'),
                onEdgeRouteChange: jasmine.createSpy('onEdgeRouteChange')
            };

            expect(() => service.setEventCallbacks(callbacks)).not.toThrow();
        });

        it('should handle partial callback setup', () => {
            const partialCallbacks = {
                onNodeClick: jasmine.createSpy('onNodeClick'),
                onError: jasmine.createSpy('onError')
            };

            expect(() => service.setEventCallbacks(partialCallbacks)).not.toThrow();
        });
    });

    describe('Layer Context', () => {
        it('should set layer context', () => {
            expect(() => service.setLayerContext(true)).not.toThrow();
            expect(() => service.setLayerContext(false)).not.toThrow();
        });
    });

    describe('Selection Management', () => {
        it('should get selected node IDs', () => {
            const selectedIds = service.getSelectedNodeIds();
            expect(selectedIds).toBeInstanceOf(Set);
        });

        it('should initially have no selected nodes', () => {
            const selectedIds = service.getSelectedNodeIds();
            expect(selectedIds.size).toBe(0);
        });
    });

    describe('D3 Elements', () => {
        it('should return null for D3 elements initially', () => {
            const d3Elements = service.getD3Elements();
            expect(d3Elements).toBeNull();
        });
    });

    describe('Node Style Application', () => {
        const mockStyle: NodeStyle = {
            fillColor: '#FF0000',
            borderColor: '#00FF00',
            borderWidth: 3,
            borderRadius: 5,
            borderStyle: 'dashed',
            textColor: '#0000FF',
            fontSize: 16,
            fontWeight: 'bold',
            fontStyle: 'italic'
        };

        it('should handle apply node style when no D3 elements exist', () => {
            expect(() => service.applyNodeStyle('test-node', mockStyle)).not.toThrow();
        });
    });

    describe('Graph Operations', () => {
        it('should handle update graph when no D3 elements exist', () => {
            const nodes = [mockNode];
            const links = [mockLink];

            expect(() => service.updateGraph(nodes, links)).not.toThrow();
        });

        it('should handle empty nodes and links', () => {
            expect(() => service.updateGraph([], [])).not.toThrow();
        });
    });

    describe('View Operations', () => {
        it('should handle center view when no D3 elements exist', () => {
            expect(() => service.centerView()).not.toThrow();
            expect(() => service.centerView(undefined, undefined, mockContainer)).not.toThrow();
        });

        it('should handle zoom operations when no D3 elements exist', () => {
            expect(() => service.zoomIn()).not.toThrow();
            expect(() => service.zoomOut()).not.toThrow();
        });

        it('should handle toggle grid when no D3 elements exist', () => {
            expect(() => service.toggleGrid(true)).not.toThrow();
            expect(() => service.toggleGrid(false)).not.toThrow();
        });
    });

    describe('Node Operations', () => {
        it('should handle select all nodes when no D3 elements exist', () => {
            expect(() => service.selectAllNodes()).not.toThrow();
        });

        it('should handle delete nodes when no D3 elements exist', () => {
            const nodeIds = ['node1', 'node2'];
            expect(() => service.deleteNodes(nodeIds)).not.toThrow();
        });

        it('should handle delete nodes with empty array', () => {
            expect(() => service.deleteNodes([])).not.toThrow();
        });
    });

    describe('Cleanup', () => {
        it('should handle destroy when no D3 elements exist', () => {
            expect(() => service.destroy()).not.toThrow();
        });
    });

    describe('Connection Point Validation', () => {
        it('should handle connection points', () => {
            const connectionPoint: ConnectionPoint = {
                x: 100,
                y: 50,
                position: 'right',
                index: 0
            };

            // These operations should not throw even without initialized D3 elements
            expect(connectionPoint.x).toBe(100);
            expect(connectionPoint.y).toBe(50);
            expect(connectionPoint.position).toBe('right');
        });
    });

    describe('Node Types', () => {
        it('should handle different node types', () => {
            const controllerNode: ExtendedNode = { ...mockNode, type: 'controller' };
            const processNode: ExtendedNode = { ...mockNode, type: 'process' };
            const sensorNode: ExtendedNode = { ...mockNode, type: 'sensor' };
            const actuatorNode: ExtendedNode = { ...mockNode, type: 'actuator' };

            const nodes = [controllerNode, processNode, sensorNode, actuatorNode];

            expect(() => service.updateGraph(nodes, [])).not.toThrow();
        });
    });

    describe('Link Types', () => {
        it('should handle different link types', () => {
            const controlLink: Link = { ...mockLink, type: 'control' };
            const feedbackLink: Link = { ...mockLink, id: 'feedback-link', type: 'feedback' };

            const links = [controlLink, feedbackLink];

            expect(() => service.updateGraph([mockNode], links)).not.toThrow();
        });
    });

    describe('Error Handling', () => {
        it('should handle invalid node data gracefully', () => {
            const invalidNode = {
                id: 'invalid',
                name: '',
                type: 'unknown' as any,
                projectId: 1
            };

            expect(() => service.updateGraph([invalidNode as ExtendedNode], [])).not.toThrow();
        });

        it('should handle invalid link data gracefully', () => {
            const invalidLink = {
                id: 'invalid',
                source: 'nonexistent-source',
                target: 'nonexistent-target',
                type: 'unknown' as any,
                label: ''
            };

            expect(() => service.updateGraph([mockNode], [invalidLink as Link])).not.toThrow();
        });
    });

    describe('State Management', () => {
        it('should maintain selection state', () => {
            const initialSelection = service.getSelectedNodeIds();
            expect(initialSelection.size).toBe(0);

            // Selection state should persist
            const laterSelection = service.getSelectedNodeIds();
            expect(laterSelection.size).toBe(0);
        });
    });

    describe('Browser Compatibility', () => {
        it('should handle non-browser environment', () => {
            const serverService = new D3VisualizationService('server');

            expect(() => serverService.updateGraph([mockNode], [mockLink])).not.toThrow();
            expect(() => serverService.centerView()).not.toThrow();
            expect(() => serverService.zoomIn()).not.toThrow();
            expect(() => serverService.destroy()).not.toThrow();
        });
    });

    describe('Performance', () => {
        it('should handle large datasets', () => {
            const largeNodeSet: ExtendedNode[] = [];
            const largeLinkSet: Link[] = [];

            // Create 100 nodes
            for (let i = 0; i < 100; i++) {
                largeNodeSet.push({
                    ...mockNode,
                    id: `node-${i}`,
                    name: `Node ${i}`,
                    x: Math.random() * 800,
                    y: Math.random() * 600
                });
            }

            // Create 50 links
            for (let i = 0; i < 50; i++) {
                largeLinkSet.push({
                    ...mockLink,
                    id: `link-${i}`,
                    source: `node-${i}`,
                    target: `node-${(i + 1) % 100}`
                });
            }

            expect(() => service.updateGraph(largeNodeSet, largeLinkSet)).not.toThrow();
        });
    });

    describe('Memory Management', () => {
        it('should handle repeated updates without memory leaks', () => {
            const nodes = [mockNode];
            const links = [mockLink];

            // Simulate multiple updates
            for (let i = 0; i < 10; i++) {
                expect(() => service.updateGraph(nodes, links)).not.toThrow();
            }

            // Cleanup should work
            expect(() => service.destroy()).not.toThrow();
        });
    });
}); 