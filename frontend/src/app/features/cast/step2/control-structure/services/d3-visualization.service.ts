import { isPlatformBrowser } from '@angular/common';
import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import * as d3 from 'd3';
import { BehaviorSubject, Observable } from 'rxjs';
import { ExtendedNode, Link, NodeStyle, ProcessVariable } from '../store/control-structure.state';
import { ConnectionPoint, D3Elements, Point, ResizeHandle } from '../types/control-structure.types';
import { ControlStructureUtils } from '../utils/control-structure.utils';

@Injectable({
    providedIn: 'root',
})
export class D3VisualizationService {
    private d3Elements: D3Elements | null = null;
    private touchPoints: Touch[] = [];
    private lastTouchDistance: number | null = null;
    private lastTouchCenter: { x: number; y: number } | null = null;

    // Selection state
    private selectedNodeIds = new Set<string>();
    private isSelecting = false;
    private selectionStart: { x: number; y: number } | null = null;
    private selectionRect: { x: number; y: number; width: number; height: number } | null = null;
    private isShiftPressed = false;

    // Resize state
    private isResizing = false;
    private activeResizeHandle: ResizeHandle | null = null;
    private resizeStartDimensions: { width: number; height: number } | null = null;
    private resizeStartPosition: { x: number; y: number } | null = null;

    // Connection drawing state
    private isDrawingConnection = false;
    private connectionSource: { node: ExtendedNode; point: ConnectionPoint } | null = null;
    private connectionTarget: { node: ExtendedNode; point: ConnectionPoint } | null = null;

    // Context flag to track if we're in a layer modal
    private isLayerContext = false;

    // Edge editing state
    private selectedEdgeIds = new Set<string>();
    private isDraggingEdgeEnd = false;
    private draggingEdgeEnd: { edgeId: string; end: 'source' | 'target' } | null = null;
    private isDraggingBendPoint = false;
    private draggingBendPoint: { edgeId: string; pointIndex: number } | null = null;

    // Event callbacks
    private onNodeClickCallback?: (event: MouseEvent, node: ExtendedNode) => void;
    private onNodeDoubleClickCallback?: (event: MouseEvent, node: ExtendedNode) => void;
    private onConnectionStartCallback?: (
        sourceNode: ExtendedNode,
        targetNode: ExtendedNode,
        sourcePoint: ConnectionPoint,
        targetPoint: ConnectionPoint,
    ) => void;
    private onNodePositionUpdateCallback?: (nodeId: string, x: number, y: number) => void;
    private onNodeDimensionsUpdateCallback?: (nodeId: string, width: number, height: number) => void;
    private onSelectionChangeCallback?: (selectedIds: Set<string>) => void;
    private onLayerModalOpenCallback?: (node: ExtendedNode) => void;
    private onConnectionLabelEditCallback?: (link: Link) => void;
    private onToggleNodeCollapseCallback?: (nodeId: string) => void;
    private onErrorCallback?: (message: string) => void;

    // Edge editing callbacks
    private onEdgeSelectionChangeCallback?: (selectedEdgeIds: Set<string>) => void;
    private onEdgeTargetChangeCallback?: (
        edgeId: string,
        newTargetNodeId: string,
        newTargetPoint: ConnectionPoint,
    ) => void;
    private onEdgeSourceChangeCallback?: (
        edgeId: string,
        newSourceNodeId: string,
        newSourcePoint: ConnectionPoint,
    ) => void;
    private onEdgeRouteChangeCallback?: (edgeId: string, newRoute: { x: number; y: number }[]) => void;

    // Observables for D3 state
    private zoomTransform$ = new BehaviorSubject<any>(null);

    constructor(@Inject(PLATFORM_ID) private platformId: Object) {}

    private isBrowser(): boolean {
        return isPlatformBrowser(this.platformId);
    }

    /**
     * Set event callbacks
     */
    setEventCallbacks(callbacks: {
        onNodeClick?: (event: MouseEvent, node: ExtendedNode) => void;
        onNodeDoubleClick?: (event: MouseEvent, node: ExtendedNode) => void;
        onConnectionStart?: (
            sourceNode: ExtendedNode,
            targetNode: ExtendedNode,
            sourcePoint: ConnectionPoint,
            targetPoint: ConnectionPoint,
        ) => void;
        onNodePositionUpdate?: (nodeId: string, x: number, y: number) => void;
        onNodeDimensionsUpdate?: (nodeId: string, width: number, height: number) => void;
        onSelectionChange?: (selectedIds: Set<string>) => void;
        onLayerModalOpen?: (node: ExtendedNode) => void;
        onConnectionLabelEdit?: (link: Link) => void;
        onToggleNodeCollapse?: (nodeId: string) => void;
        onError?: (message: string) => void;
        onEdgeSelectionChange?: (selectedEdgeIds: Set<string>) => void;
        onEdgeTargetChange?: (edgeId: string, newTargetNodeId: string, newTargetPoint: ConnectionPoint) => void;
        onEdgeSourceChange?: (edgeId: string, newSourceNodeId: string, newSourcePoint: ConnectionPoint) => void;
        onEdgeRouteChange?: (edgeId: string, newRoute: { x: number; y: number }[]) => void;
    }): void {
        this.onNodeClickCallback = callbacks.onNodeClick;
        this.onNodeDoubleClickCallback = callbacks.onNodeDoubleClick;
        this.onConnectionStartCallback = callbacks.onConnectionStart;
        this.onNodePositionUpdateCallback = callbacks.onNodePositionUpdate;
        this.onNodeDimensionsUpdateCallback = callbacks.onNodeDimensionsUpdate;
        this.onSelectionChangeCallback = callbacks.onSelectionChange;
        this.onLayerModalOpenCallback = callbacks.onLayerModalOpen;
        this.onConnectionLabelEditCallback = callbacks.onConnectionLabelEdit;
        this.onToggleNodeCollapseCallback = callbacks.onToggleNodeCollapse;
        this.onErrorCallback = callbacks.onError;
        this.onEdgeSelectionChangeCallback = callbacks.onEdgeSelectionChange;
        this.onEdgeTargetChangeCallback = callbacks.onEdgeTargetChange;
        this.onEdgeSourceChangeCallback = callbacks.onEdgeSourceChange;
        this.onEdgeRouteChangeCallback = callbacks.onEdgeRouteChange;
    }

    /**
     * Set layer context to control whether layer icons are shown
     */
    setLayerContext(isLayerContext: boolean): void {
        this.isLayerContext = isLayerContext;
    }

    /**
     * Initialize D3 visualization
     */
    initializeD3(svgElement: SVGElement, containerElement: HTMLElement): D3Elements | null {
        if (!this.isBrowser() || !svgElement) {
            return null;
        }

        const svg = d3.select(svgElement);

        // Setup grid pattern and markers
        this.setupSVGDefs(svg);

        // Create main container
        const container = svg.append('g').attr('class', 'main-container');

        // Setup background grid
        this.setupBackgroundGrid(container, svg);

        // Create selection rectangle
        const selectionRectElement = this.createSelectionRect(container);

        // Create drag line
        const dragLine = this.createDragLine(container);

        // Initialize zoom behavior
        const zoom = this.setupZoomBehavior(svg, container);
        svg.call(zoom);

        // Center initial view
        this.centerView(svg, container, containerElement);

        // Initialize force simulation
        const simulation = this.createSimulation();

        // Setup keyboard event listeners
        this.setupKeyboardEvents();

        this.d3Elements = {
            svg,
            container,
            nodeElements: null,
            linkElements: null,
            linkLabels: null,
            simulation,
            zoom,
            dragLine,
            selectionRectElement,
        };

        return this.d3Elements;
    }

    /**
     * Setup keyboard event listeners
     */
    private setupKeyboardEvents(): void {
        if (!this.isBrowser()) return;

        // Add ESC key handler to clear selections
        d3.select(document).on('keydown.selection', (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                this.clearSelection();
                this.clearEdgeSelection();
                if (this.onSelectionChangeCallback) {
                    this.onSelectionChangeCallback(new Set());
                }
                if (this.onEdgeSelectionChangeCallback) {
                    this.onEdgeSelectionChangeCallback(new Set());
                }
            }
        });
    }

    /**
     * Setup SVG definitions (patterns, markers, etc.)
     */
    private setupSVGDefs(svg: any): void {
        const defs = svg.append('defs');

        // Grid pattern - using radial-gradient dots like in layer view
        const gridPattern = defs
            .append('pattern')
            .attr('id', 'grid')
            .attr('width', 20)
            .attr('height', 20)
            .attr('patternUnits', 'userSpaceOnUse');

        // Add a circle for the dot pattern
        gridPattern.append('circle').attr('cx', 10).attr('cy', 10).attr('r', 1).attr('fill', '#d1d5db');

        this.ensureArrowMarkers(defs);
    }

    /**
     * Ensure arrow markers are defined in the SVG defs
     */
    private ensureArrowMarkers(defs: any): void {
        // Define arrow markers for different connection types
        const connectionTypes = [
            { type: 'control', color: '#000000' }, // Black for control
            { type: 'feedback', color: '#000000' }, // Black for feedback
        ];

        connectionTypes.forEach(({ type, color }) => {
            // Remove existing marker if it exists to avoid duplicates
            defs.select(`#arrow-${type}`).remove();

            defs.append('marker')
                .attr('id', `arrow-${type}`)
                .attr('viewBox', '0 -5 10 10')
                .attr('refX', 8)
                .attr('refY', 0)
                .attr('markerWidth', 12) // Doubled from 6 to 12
                .attr('markerHeight', 12) // Doubled from 6 to 12
                .attr('markerUnits', 'userSpaceOnUse') // Prevent scaling with stroke width
                .attr('orient', 'auto')
                .append('path')
                .attr('d', 'M0,-5L10,0L0,5')
                .attr('fill', color);
        });

        // Preview arrow for connection drawing (neutral gray)
        defs.select('#arrow-preview').remove();
        defs.append('marker')
            .attr('id', 'arrow-preview')
            .attr('viewBox', '0 -5 10 10')
            .attr('refX', 8)
            .attr('refY', 0)
            .attr('markerWidth', 16) // Doubled from 8 to 16
            .attr('markerHeight', 16) // Doubled from 8 to 16
            .attr('markerUnits', 'userSpaceOnUse') // Prevent scaling with stroke width
            .attr('orient', 'auto')
            .append('path')
            .attr('d', 'M0,-5L10,0L0,5')
            .attr('fill', '#666');
    }

    /**
     * Setup background grid with interaction
     */
    private setupBackgroundGrid(container: any, svg: any): void {
        const gridSize = 20000;
        const background = container
            .append('rect')
            .attr('class', 'grid-background')
            .attr('width', gridSize)
            .attr('height', gridSize)
            .attr('x', -gridSize / 2)
            .attr('y', -gridSize / 2)
            .attr('fill', 'url(#grid)')
            .style('pointer-events', 'all');

        // Setup background mouse events for selection
        this.setupBackgroundEvents(background, container);
    }

    /**
     * Setup background mouse events for selection rectangle
     */
    private setupBackgroundEvents(background: any, container: any): void {
        background
            .on('mousedown', (event: MouseEvent) => {
                if (event.button !== 0 || (event.target as Element).closest('.node')) return;

                const containerNode = container.node();
                if (!containerNode) return;

                const [x, y] = d3.pointer(event, containerNode);

                this.isSelecting = true;
                this.isShiftPressed = event.shiftKey;
                this.selectionStart = { x, y };
                this.selectionRect = { x, y, width: 0, height: 0 };

                if (!event.shiftKey) {
                    this.clearSelection();
                }

                this.updateSelectionRect();
            })
            .on('mousemove', (event: MouseEvent) => {
                if (!this.isSelecting || !this.selectionStart) return;

                const containerNode = container.node();
                if (!containerNode) return;

                const [mouseX, mouseY] = d3.pointer(event, containerNode);
                const sx = this.selectionStart.x;
                const sy = this.selectionStart.y;

                this.selectionRect = {
                    x: Math.min(sx, mouseX),
                    y: Math.min(sy, mouseY),
                    width: Math.abs(mouseX - sx),
                    height: Math.abs(mouseY - sy),
                };

                this.updateSelectionRect();
                this.updateSelectedNodes();
            })
            .on('mouseup', () => {
                if (!this.isSelecting) return;

                this.isSelecting = false;
                this.isShiftPressed = false;
                this.selectionStart = null;

                this.d3Elements?.selectionRectElement.style('display', 'none');
                this.updateSelectedNodes();
                this.showResizeHandlesForSelected();

                if (this.onSelectionChangeCallback) {
                    this.onSelectionChangeCallback(new Set(this.selectedNodeIds));
                }
            })
            .on('click', (event: MouseEvent) => {
                // Check if click is on background (empty space) - not on nodes or other interactive elements
                const target = event.target as Element;
                const isBackgroundClick =
                    target.classList.contains('grid-background') ||
                    (!target.closest('.node') &&
                        !target.closest('.link') &&
                        !target.closest('.connection-point') &&
                        !target.closest('.resize-handle'));

                if (isBackgroundClick && !this.isSelecting && !event.shiftKey) {
                    this.clearSelection();
                    this.clearEdgeSelection();
                    if (this.onSelectionChangeCallback) {
                        this.onSelectionChangeCallback(new Set());
                    }
                    if (this.onEdgeSelectionChangeCallback) {
                        this.onEdgeSelectionChangeCallback(new Set());
                    }
                }
            });
    }

    /**
     * Create selection rectangle
     */
    private createSelectionRect(container: any): any {
        return container
            .append('rect')
            .attr('class', 'selection-rect')
            .attr('fill', 'rgba(82, 130, 255, 0.1)')
            .attr('stroke', 'rgb(82, 130, 255)')
            .attr('stroke-dasharray', '3,3')
            .attr('stroke-width', 1)
            .style('display', 'none')
            .style('pointer-events', 'none');
    }

    /**
     * Create drag line for connections
     */
    private createDragLine(container: any): any {
        return container
            .append('path')
            .attr('class', 'connection-drag-line')
            .attr('d', 'M0,0L0,0')
            .style('stroke', '#666')
            .style('stroke-width', '3px')
            .style('fill', 'none')
            .style('pointer-events', 'none')
            .style('opacity', '0')
            .attr('marker-end', 'url(#arrow-preview)');
    }

    /**
     * Setup zoom behavior
     */
    private setupZoomBehavior(svg: any, container: any): any {
        return d3
            .zoom()
            .scaleExtent([0.1, 4])
            .filter((event) => {
                // Handle different event types for zoom
                if (event.type === 'wheel' && event.ctrlKey) return true;
                if (event.type === 'touchstart' || event.type === 'touchmove') {
                    return this.handleTouchZoom(event);
                }
                return event.button === 1; // Middle mouse button
            })
            .on('zoom', (event: any) => {
                container.attr('transform', event.transform);
                this.zoomTransform$.next(event.transform);

                // Update grid pattern size based on zoom level
                this.updateGridPattern(event.transform.k);
            });
    }

    /**
     * Handle touch zoom gestures
     */
    private handleTouchZoom(event: TouchEvent): boolean {
        const touches = event.touches;
        this.touchPoints = Array.from(touches);

        if (touches.length === 2) {
            const currentDistance = this.getTouchDistance(this.touchPoints);
            const currentCenter = this.getTouchCenter(this.touchPoints);

            if (event.type === 'touchstart') {
                this.lastTouchDistance = currentDistance;
                this.lastTouchCenter = currentCenter;
                return true;
            }

            if (this.lastTouchDistance !== null && this.lastTouchCenter !== null) {
                const distanceDelta = Math.abs(currentDistance - this.lastTouchDistance);
                const centerDelta = Math.sqrt(
                    Math.pow(currentCenter.x - this.lastTouchCenter.x, 2) +
                        Math.pow(currentCenter.y - this.lastTouchCenter.y, 2),
                );

                this.lastTouchDistance = currentDistance;
                this.lastTouchCenter = currentCenter;

                return distanceDelta > 5 || centerDelta > 5;
            }
        }

        this.lastTouchDistance = null;
        this.lastTouchCenter = null;
        return touches.length === 2;
    }

    private getTouchDistance(touches: Touch[]): number {
        if (touches.length < 2) return 0;
        const dx = touches[1].clientX - touches[0].clientX;
        const dy = touches[1].clientY - touches[0].clientY;
        return Math.sqrt(dx * dx + dy * dy);
    }

    private getTouchCenter(touches: Touch[]): { x: number; y: number } {
        if (touches.length < 2) return { x: 0, y: 0 };
        return {
            x: (touches[0].clientX + touches[1].clientX) / 2,
            y: (touches[0].clientY + touches[1].clientY) / 2,
        };
    }

    /**
     * Create force simulation
     */
    private createSimulation(): any {
        return d3
            .forceSimulation([])
            .force(
                'link',
                d3.forceLink().id((d: any) => d.id),
            )
            .force('charge', null)
            .force('center', null)
            .stop();
    }

    /**
     * Center the view on the nodes
     */
    centerView(svg?: any, container?: any, containerElement?: HTMLElement): void {
        const svgEl = svg || this.d3Elements?.svg;
        const cont = container || this.d3Elements?.container;
        const zoom = this.d3Elements?.zoom;

        if (!svgEl || !cont || !zoom) return;

        const rawWidth = containerElement?.clientWidth || 800;
        const rawHeight = containerElement?.clientHeight || 600;

        // The style palette takes up 220px on the right side and may overlay the graph area
        const stylePaletteWidth = 220;
        const effectiveWidth = rawWidth - stylePaletteWidth;
        const effectiveHeight = rawHeight;

        // Get all nodes from the simulation
        const nodes = this.d3Elements?.simulation?.nodes() || [];

        if (nodes.length === 0) {
            // If no nodes, center on origin in the effective viewport
            const transform = d3.zoomIdentity.translate(effectiveWidth / 2, effectiveHeight / 2).scale(1);

            svgEl.transition().duration(750).call(zoom.transform, transform);
            return;
        }

        // Calculate bounding box of all nodes
        let minX = Infinity,
            maxX = -Infinity;
        let minY = Infinity,
            maxY = -Infinity;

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

        // If we couldn't find valid bounds, fall back to origin
        if (minX === Infinity || maxX === -Infinity || minY === Infinity || maxY === -Infinity) {
            const transform = d3.zoomIdentity.translate(effectiveWidth / 2, effectiveHeight / 2).scale(1);

            svgEl.transition().duration(750).call(zoom.transform, transform);
            return;
        }

        // Calculate center of bounding box
        const centerX = (minX + maxX) / 2;
        const centerY = (minY + maxY) / 2;

        // Calculate scale to fit all nodes with some padding using effective dimensions
        const boundsWidth = maxX - minX;
        const boundsHeight = maxY - minY;
        const padding = 100; // Padding around the nodes

        const scaleX = (effectiveWidth - padding * 2) / boundsWidth;
        const scaleY = (effectiveHeight - padding * 2) / boundsHeight;
        const scale = Math.min(Math.max(Math.min(scaleX, scaleY), 0.1), 2); // Limit scale between 0.1 and 2

        // Create transform to center on nodes in the effective viewport
        // We want the content center to be at the effective viewport center
        const viewportCenterX = effectiveWidth / 2;
        const viewportCenterY = effectiveHeight / 2;

        // Calculate where the content center should be positioned
        const translateX = viewportCenterX - centerX * scale;
        const translateY = viewportCenterY - centerY * scale;

        const transform = d3.zoomIdentity.translate(translateX, translateY).scale(scale);

        // Apply transform directly to avoid any rounding issues
        svgEl.transition().duration(750).call(zoom.transform, transform);
    }

    /**
     * Zoom in
     */
    zoomIn(): void {
        if (!this.d3Elements) return;

        const { svg, zoom } = this.d3Elements;
        const svgNode = svg.node();
        if (!svgNode) return;

        const currentTransform = d3.zoomTransform(svgNode);
        const newScale = Math.min(currentTransform.k * 1.25, zoom.scaleExtent()[1]);
        const transform = currentTransform.scale(newScale / currentTransform.k);

        svg.transition().duration(300).call(zoom.transform, transform);
    }

    /**
     * Zoom out
     */
    zoomOut(): void {
        if (!this.d3Elements) return;

        const { svg, zoom } = this.d3Elements;
        const svgNode = svg.node();
        if (!svgNode) return;

        const currentTransform = d3.zoomTransform(svgNode);
        const newScale = Math.max(currentTransform.k * 0.8, zoom.scaleExtent()[0]);
        const transform = currentTransform.scale(newScale / currentTransform.k);

        svg.transition().duration(300).call(zoom.transform, transform);
    }

    /**
     * Toggle grid visibility
     */
    toggleGrid(show: boolean): void {
        if (!this.d3Elements) return;

        this.d3Elements.container.select('.grid-background').style('opacity', show ? 1 : 0);
    }

    /**
     * Update grid pattern size based on zoom level
     */
    private updateGridPattern(zoomScale: number): void {
        if (!this.d3Elements) return;

        // Calculate grid size based on zoom level
        // At zoom level 1, grid size is 20px
        // At zoom level 0.1, grid size should be larger (200px) to remain visible
        // At zoom level 4, grid size should be smaller (5px) to not be too dense
        const baseGridSize = 20;
        const adjustedGridSize = Math.max(5, Math.min(200, baseGridSize / zoomScale));

        // Calculate dot size based on grid size (keep proportion)
        const baseDotSize = 1;
        const adjustedDotSize = Math.max(0.3, Math.min(10, baseDotSize / zoomScale));

        // Update the grid pattern
        const gridPattern = this.d3Elements.svg.select('defs #grid');
        if (!gridPattern.empty()) {
            gridPattern.attr('width', adjustedGridSize).attr('height', adjustedGridSize);

            // Update the dot position and size
            gridPattern
                .select('circle')
                .attr('cx', adjustedGridSize / 2)
                .attr('cy', adjustedGridSize / 2)
                .attr('r', adjustedDotSize);
        }
    }

    /**
     * Update graph with new data
     */
    updateGraph(nodes: ExtendedNode[], links: Link[]): void {
        if (!this.d3Elements) {
            console.warn('D3 elements not initialized');
            return;
        }

        // Ensure arrow markers are always present
        const defs = this.d3Elements.svg.select('defs');
        if (!defs.empty()) {
            this.ensureArrowMarkers(defs);
        }

        // Create mutable copies to avoid NgRx immutability issues
        const mutableNodes = nodes.map((node) => ({ ...node }));
        const mutableLinks = links.map((link) => ({ ...link }));

        // Update simulation data
        this.d3Elements.simulation.nodes(mutableNodes);
        this.d3Elements.simulation.force('link').links(mutableLinks);

        // Ensure proper groups exist and are in the right order
        this.ensureGroupsExist(this.d3Elements.container);

        // Update visual elements (links first, then nodes for proper z-order)
        this.updateLinks(this.d3Elements.container.select('.links-group'), mutableLinks);
        this.updateNodes(this.d3Elements.container.select('.nodes-group'), mutableNodes);

        // Update positions
        this.updatePositions();
    }

    /**
     * Ensure SVG groups exist in proper order
     */
    private ensureGroupsExist(container: any): void {
        // Create groups if they don't exist, in proper z-order
        // Nodes first, then links on top for better edge visibility and interaction
        if (container.select('.nodes-group').empty()) {
            container.append('g').attr('class', 'nodes-group');
        }
        if (container.select('.links-group').empty()) {
            container.append('g').attr('class', 'links-group');
        }
    }

    /**
     * Update link elements
     */
    private updateLinks(container: any, links: Link[]): void {
        const linkElements = container.selectAll('.link').data(links, (d: any) => d.id);

        linkElements.exit().remove();

        const linkEnter = linkElements
            .enter()
            .append('g')
            .attr('class', 'link')
            .attr('id', (d: Link) => d.id);

        this.setupLinkElements(linkEnter);

        const allLinks = linkElements.merge(linkEnter);

        // Update existing links - this is crucial for showing data changes
        // Update stroke color on the link-path elements specifically
        allLinks
            .select('.link-path')
            .style('stroke', (d: Link) => {
                // Use black color for all connection types
                switch (d.type) {
                    case 'feedback':
                        return '#000000'; // Black color for feedback
                    case 'control':
                        return '#000000'; // Black color for control
                    default:
                        return '#000000'; // Default to black
                }
            })
            .style('stroke-dasharray', (d: Link) => (d.type === 'feedback' ? '5,5' : 'none'))
            .attr('marker-end', (d: Link) => `url(#arrow-${d.type})`);

        // Update link labels for existing elements (this was missing!)
        allLinks
            .select('.link-label')
            .text((d: Link) => d.label || '')
            .style('fill', '#000000'); // Ensure labels stay black

        // Update tooltips for existing elements
        allLinks.select('title').text((d: Link) => {
            switch (d.type) {
                case 'control':
                    return 'Control Action';
                case 'feedback':
                    return 'Feedback';
                default:
                    return 'Connection';
            }
        });

        this.d3Elements!.linkElements = allLinks;

        // Update link paths and labels positioning
        this.updateLinkPaths();
        this.updateLinkLabels();
    }

    /**
     * Setup link elements
     */
    private setupLinkElements(linkEnter: any): void {
        // Add invisible hit area for better click detection (especially for dotted lines)
        linkEnter
            .append('path')
            .attr('class', 'link-hit-area')
            .attr('marker-end', null) // Explicitly ensure no arrow markers
            .attr('marker-start', null) // Explicitly ensure no arrow markers
            .style('stroke', 'transparent')
            .style('stroke-width', '10px') // Wider invisible stroke for easier clicking
            .style('fill', 'none')
            .style('cursor', 'pointer')
            .style('pointer-events', 'stroke')
            .on('click', (event: any, d: Link) => {
                event.stopPropagation();
                this.handleEdgeClick(event, d);
            })
            .on('dblclick', (event: any, d: Link) => {
                event.stopPropagation();
                if (this.onConnectionLabelEditCallback) {
                    this.onConnectionLabelEditCallback(d);
                }
            })
            .on('contextmenu', (event: any, d: Link) => {
                event.preventDefault();
                event.stopPropagation();
                this.addBendPointAtPosition(d.id, event);
            });

        // Add visible path on top (with arrow markers)
        linkEnter
            .append('path')
            .attr('class', 'link-path')
            .attr('marker-end', (d: Link) => `url(#arrow-${d.type})`)
            .style('stroke', (d: Link) => {
                // Use black color for all connection types
                switch (d.type) {
                    case 'feedback':
                        return '#000000'; // Black color for feedback
                    case 'control':
                        return '#000000'; // Black color for control
                    default:
                        return '#000000'; // Default to black
                }
            })
            .style('stroke-width', '2px')
            .style('fill', 'none')
            .style('cursor', 'pointer')
            .style('stroke-dasharray', (d: Link) => (d.type === 'feedback' ? '5,5' : 'none'))
            .style('pointer-events', 'none'); // Disable pointer events on visible path since hit area handles them

        // Add tooltip for connection type on hover
        linkEnter.append('title').text((d: Link) => {
            switch (d.type) {
                case 'control':
                    return 'Control Action';
                case 'feedback':
                    return 'Feedback';
                default:
                    return 'Connection';
            }
        });

        // Add background rectangle for label
        linkEnter
            .append('rect')
            .attr('class', 'link-label-bg')
            .attr('fill', 'white')
            .attr('stroke', '#e0e0e0')
            .attr('stroke-width', '1')
            .attr('rx', '3')
            .attr('ry', '3')
            .style('cursor', 'pointer')
            .on('dblclick', (event: any, d: Link) => {
                event.stopPropagation();
                if (this.onConnectionLabelEditCallback) {
                    this.onConnectionLabelEditCallback(d);
                }
            });

        linkEnter
            .append('text')
            .attr('class', 'link-label')
            .attr('dy', -8)
            .attr('text-anchor', 'middle')
            .style('font-size', '12px')
            .style('fill', '#000000') // Changed to pure black
            .style('cursor', 'pointer')
            .style('font-weight', '100')
            .style('user-select', 'none')
            .style('-webkit-user-select', 'none')
            .style('-moz-user-select', 'none')
            .style('-ms-user-select', 'none')
            .text((d: Link) => d.label || '')
            .on('dblclick', (event: any, d: Link) => {
                event.stopPropagation();

                if (this.onConnectionLabelEditCallback) {
                    this.onConnectionLabelEditCallback(d);
                }
            });

        // Add edge control points group (initially hidden)
        const controlPointsGroup = linkEnter.append('g').attr('class', 'edge-control-points').style('display', 'none');

        // Add source control point
        controlPointsGroup
            .append('circle')
            .attr('class', 'edge-source-control')
            .attr('r', 8)
            .attr('fill', '#ff9800')
            .attr('stroke', '#fff')
            .attr('stroke-width', 3)
            .style('cursor', 'move')
            .call(this.setupEdgeEndDrag('source'));

        // Add target control point
        controlPointsGroup
            .append('circle')
            .attr('class', 'edge-target-control')
            .attr('r', 8)
            .attr('fill', '#ff9800')
            .attr('stroke', '#fff')
            .attr('stroke-width', 3)
            .style('cursor', 'move')
            .call(this.setupEdgeEndDrag('target'));

        // Add bend point controls (will be populated dynamically)
        controlPointsGroup.append('g').attr('class', 'bend-points-group');
    }

    /**
     * Update node elements
     */
    private updateNodes(container: any, nodes: ExtendedNode[]): void {
        const nodeElements = container.selectAll('.node').data(nodes, (d: any) => d.id);

        nodeElements.exit().remove();

        const nodeEnter = nodeElements
            .enter()
            .append('g')
            .attr('class', 'node')
            .attr('id', (d: ExtendedNode) => d.id);

        this.setupNodeElements(nodeEnter);

        const allNodes = nodeElements.merge(nodeEnter);

        // Update existing nodes - this is crucial for showing data changes
        allNodes.each((d: ExtendedNode, i: number, nodes: SVGGElement[]) => {
            const nodeElement = d3.select(nodes[i]);

            // Check if this is a group node
            const isGroupNode = d.name && d.name.toLowerCase().includes('group');

            // Update dimensions for all nodes first
            const width = d.width || ControlStructureUtils.DEFAULT_NODE_WIDTH;
            const height = d.height || ControlStructureUtils.DEFAULT_NODE_HEIGHT;

            // Update main rectangle
            nodeElement
                .select('.node-shape rect')
                .attr('width', width)
                .attr('height', height)
                .attr('x', -width / 2)
                .attr('y', -height / 2);

            // Update hover area
            nodeElement
                .select('.hover-area')
                .attr('width', width + 20)
                .attr('height', height + 20)
                .attr('x', -(width + 20) / 2)
                .attr('y', -(height + 20) / 2);

            // Update connection points
            this.updateConnectionPointPositions(nodeElement, width, height);

            // Update resize handles
            this.updateResizeHandlePositions(nodeElement, width, height);

            // Update text position
            const textYPosition = d.type === 'controller' || isGroupNode ? -height / 2 + 20 : 0;
            nodeElement.select('.main-node-text').attr('y', textYPosition).text(d.name);

            // Special handling for controller nodes
            if (d.type === 'controller' && !isGroupNode) {
                const styleType = isGroupNode ? 'group' : d.type;
                const nodeStyle = d.style || ControlStructureUtils.getDefaultStyleForType(styleType);

                // Clear and re-render controller content with updated data and dimensions
                this.updateControllerContentDimensions(nodeElement, d, width, height, nodeStyle);
            }

            // Update layer icon position if it exists
            this.updateLayerIconPosition(nodeElement, width, height);

            // Update collapse icon position if it exists
            this.updateCollapseIconPosition(nodeElement, width, height);
        });

        this.d3Elements!.nodeElements = allNodes;

        // After all nodes are created/updated, move group nodes to the background
        this.moveGroupNodesToBackground(container);
    }

    /**
     * Move group nodes to the background by reordering DOM elements
     */
    private moveGroupNodesToBackground(container: any): void {
        const nodesGroup = container.select('.nodes-group');
        if (nodesGroup.empty()) return;

        // Get all node elements
        const allNodeElements = nodesGroup.selectAll('.node');

        // Separate group nodes from regular nodes
        const groupNodes: SVGGElement[] = [];
        const regularNodes: SVGGElement[] = [];

        allNodeElements.each(function (this: SVGGElement, d: ExtendedNode) {
            const isGroupNode = d.name && d.name.toLowerCase().includes('group');
            if (isGroupNode) {
                groupNodes.push(this);
            } else {
                regularNodes.push(this);
            }
        });

        // Reorder: move group nodes to the beginning (background)
        // In SVG, elements that appear earlier in the DOM are rendered behind later elements
        groupNodes.forEach((groupNode) => {
            // Remove from current position and insert at the beginning
            const parentNode = groupNode.parentNode;
            if (parentNode) {
                parentNode.insertBefore(groupNode, parentNode.firstChild);
            }
        });
    }

    /**
     * Setup node elements
     */
    private setupNodeElements(nodeEnter: any): void {
        // Add hover area
        nodeEnter.append('rect').attr('class', 'hover-area').attr('fill', 'transparent').style('pointer-events', 'all');

        // Add node shape group
        nodeEnter.append('g').attr('class', 'node-shape');

        // Setup node content based on type
        nodeEnter.each((d: ExtendedNode, i: number, nodes: SVGGElement[]) => {
            this.setupNodeContent(d3.select(nodes[i]), d);
        });

        // Add text
        this.setupNodeText(nodeEnter);

        // Add resize handles
        this.setupResizeHandles(nodeEnter);

        // Add connection points group
        nodeEnter.append('g').attr('class', 'connection-points-group');

        // Add connection points
        this.setupConnectionPoints(nodeEnter);

        // Setup node interactions
        this.setupNodeInteractions(nodeEnter);
    }

    /**
     * Setup node interactions (drag, click, hover)
     */
    private setupNodeInteractions(nodeEnter: any): void {
        // Setup drag behavior for multi-node selection
        const dragBehavior = d3
            .drag()
            .on('start', (event: any, d: any) => {
                event.sourceEvent.stopPropagation();

                // Store initial mouse position in container coordinates
                const [startX, startY] = d3.pointer(event.sourceEvent, this.d3Elements!.container.node());

                // Store initial positions of all selected nodes
                if (this.selectedNodeIds.has(d.id)) {
                    const selectedNodes = this.d3Elements!.simulation.nodes().filter((n: any) =>
                        this.selectedNodeIds.has(n.id),
                    );
                    selectedNodes.forEach((node: any) => {
                        node._initialDragPos = { x: node.x || 0, y: node.y || 0 };
                    });
                } else {
                    // Store initial position for single node
                    d._initialDragPos = { x: d.x || 0, y: d.y || 0 };
                }

                // Store initial mouse position
                d._initialMousePos = { x: startX, y: startY };
            })
            .on('drag', (event: any, d: any) => {
                // Get current mouse position in container coordinates
                const [currentX, currentY] = d3.pointer(event.sourceEvent, this.d3Elements!.container.node());

                // Calculate the delta from the initial mouse position
                const dx = currentX - d._initialMousePos.x;
                const dy = currentY - d._initialMousePos.y;

                // If the dragged node is selected, move all selected nodes
                if (this.selectedNodeIds.has(d.id)) {
                    const selectedNodes = this.d3Elements!.simulation.nodes().filter((n: any) =>
                        this.selectedNodeIds.has(n.id),
                    );
                    selectedNodes.forEach((node: any) => {
                        node.x = node._initialDragPos.x + dx;
                        node.y = node._initialDragPos.y + dy;
                    });
                } else {
                    // If dragged node is not selected, move only this node
                    d.x = d._initialDragPos.x + dx;
                    d.y = d._initialDragPos.y + dy;
                }

                this.updatePositions();
            })
            .on('end', (event: any, d: any) => {
                // Get final mouse position in container coordinates
                const [finalX, finalY] = d3.pointer(event.sourceEvent, this.d3Elements!.container.node());

                // Calculate the final delta
                const dx = finalX - d._initialMousePos.x;
                const dy = finalY - d._initialMousePos.y;

                // Update final positions and trigger callbacks
                if (this.selectedNodeIds.has(d.id)) {
                    const selectedNodes = this.d3Elements!.simulation.nodes().filter((n: any) =>
                        this.selectedNodeIds.has(n.id),
                    );
                    selectedNodes.forEach((node: any) => {
                        const finalPosX = node._initialDragPos.x + dx;
                        const finalPosY = node._initialDragPos.y + dy;

                        // Update node position
                        node.x = finalPosX;
                        node.y = finalPosY;

                        if (this.onNodePositionUpdateCallback) {
                            this.onNodePositionUpdateCallback(node.id, finalPosX, finalPosY);
                        }

                        // Clean up temporary properties
                        delete node._initialDragPos;
                    });
                } else {
                    const finalPosX = d._initialDragPos.x + dx;
                    const finalPosY = d._initialDragPos.y + dy;

                    // Update node position
                    d.x = finalPosX;
                    d.y = finalPosY;

                    if (this.onNodePositionUpdateCallback) {
                        this.onNodePositionUpdateCallback(d.id, finalPosX, finalPosY);
                    }

                    // Clean up temporary properties
                    delete d._initialDragPos;
                }

                // Clean up mouse position
                delete d._initialMousePos;

                this.updatePositions();
            });

        // Apply drag behavior to nodes
        nodeEnter.call(dragBehavior);

        // Setup click behavior for selection
        nodeEnter.on('click', (event: MouseEvent, d: ExtendedNode) => {
            event.stopPropagation();
            this.handleNodeClick(event, d);
        });

        // Setup double-click behavior for editing
        nodeEnter.on('dblclick', (event: MouseEvent, d: ExtendedNode) => {
            event.stopPropagation();

            // Check if we clicked on a connection point - if so, don't open edit view
            const target = event.target as Element;
            if (
                target.closest('.connection-point') ||
                target.closest('.connection-handle') ||
                target.closest('.connection-handle-hit-area')
            ) {
                return;
            }

            if (this.onNodeDoubleClickCallback) {
                this.onNodeDoubleClickCallback(event, d);
            }
        });

        // Setup hover effects
        nodeEnter
            .on('mouseenter', (event: MouseEvent, d: ExtendedNode) => {
                this.handleNodeMouseEnter(event, d);
            })
            .on('mouseleave', (event: MouseEvent, d: ExtendedNode) => {
                this.handleNodeMouseLeave(event, d);
            });
    }

    /**
     * Handle node click for selection
     */
    private handleNodeClick(event: MouseEvent, node: ExtendedNode): void {
        const isShiftKey = event.shiftKey;
        const nodeId = node.id;

        // If shift key is not pressed, clear the current selections
        if (!isShiftKey) {
            // Hide resize handles on all nodes
            if (this.d3Elements) {
                this.d3Elements.container.selectAll('.resize-handles').style('display', 'none');
            }

            // Clear node selection
            this.selectedNodeIds.clear();
            if (this.d3Elements) {
                this.d3Elements.container.selectAll('.node').classed('selected', false);
            }

            // Clear edge selection
            this.clearEdgeSelection();

            // Notify about edge selection change
            if (this.onEdgeSelectionChangeCallback) {
                this.onEdgeSelectionChangeCallback(new Set());
            }
        }

        // Toggle selection state for this node
        const isSelected = this.selectedNodeIds.has(nodeId);
        if (isSelected) {
            this.selectedNodeIds.delete(nodeId);
            d3.select(event.currentTarget as Element)
                .classed('selected', false)
                .select('.resize-handles')
                .style('display', 'none');
        } else {
            this.selectedNodeIds.add(nodeId);
            d3.select(event.currentTarget as Element)
                .classed('selected', true)
                .select('.resize-handles')
                .style('display', null);
        }

        if (this.onNodeClickCallback) {
            this.onNodeClickCallback(event, node);
        }

        if (this.onSelectionChangeCallback) {
            this.onSelectionChangeCallback(new Set(this.selectedNodeIds));
        }
    }

    /**
     * Handle node mouse enter
     */
    private handleNodeMouseEnter(event: MouseEvent, node: ExtendedNode): void {
        const nodeElement = d3.select(event.currentTarget as Element);

        // During edge dragging, don't interfere with connection point visibility
        if (!this.isDraggingEdgeEnd) {
            // Show all connection points for this node
            nodeElement.selectAll('.connection-handle').style('opacity', 1);
        }

        // Add hover class
        nodeElement.classed('hovered', true);
    }

    /**
     * Handle node mouse leave
     */
    private handleNodeMouseLeave(event: MouseEvent, node: ExtendedNode): void {
        const nodeElement = d3.select(event.currentTarget as Element);

        // During edge dragging, don't interfere with connection point visibility
        if (!this.isDraggingEdgeEnd) {
            // Only hide connection points if not in active interaction states
            // When dragging edge ends, we want ALL connection points to stay visible
            if (
                !this.isDrawingConnection &&
                !this.isDraggingEdgeEnd &&
                this.selectedEdgeIds.size === 0 &&
                !nodeElement.classed('dragging')
            ) {
                nodeElement.selectAll('.connection-handle').style('opacity', 0);
            }
        }

        // Remove hover class
        nodeElement.classed('hovered', false);
    }

    /**
     * Setup node content (shapes, internal elements)
     */
    private setupNodeContent(nodeElement: any, node: ExtendedNode): void {
        // Check if this is a group node for special styling
        const isGroupNode = node.name && node.name.toLowerCase().includes('group');

        // Use group styling for group nodes, otherwise use normal type
        const styleType = isGroupNode ? 'group' : node.type;
        const nodeStyle = node.style || ControlStructureUtils.getDefaultStyleForType(styleType);

        // Calculate dimensions based on collapse state for controllers
        let dimensions;
        if (node.type === 'controller' && !isGroupNode) {
            const isCollapsed = node.collapsed !== false; // Default to true (collapsed)
            if (isCollapsed) {
                // Collapsed: use default height and standard width
                dimensions = {
                    width: node.width || 200,
                    height: 50, // Fixed collapsed height
                };
            } else {
                // Expanded: use full calculated dimensions
                dimensions = ControlStructureUtils.calculateNodeDimensions(node, this.d3Elements?.svg);
            }
        } else {
            // Non-controller nodes use regular dimensions
            dimensions = ControlStructureUtils.calculateNodeDimensions(node, this.d3Elements?.svg);
        }

        node.width = dimensions.width;
        node.height = dimensions.height;

        const shape = nodeElement.select('.node-shape');

        // Create main rectangle
        const mainRect = shape
            .append('rect')
            .attr('width', dimensions.width)
            .attr('height', dimensions.height)
            .attr('x', -dimensions.width / 2)
            .attr('y', -dimensions.height / 2)
            .attr('fill', nodeStyle.fillColor)
            .attr('stroke', nodeStyle.borderColor)
            .attr('stroke-width', nodeStyle.borderWidth);

        // Apply styling
        this.applyNodeStyling(mainRect, nodeStyle);

        // Setup controller-specific content
        if (node.type === 'controller') {
            this.setupControllerContent(shape, node, dimensions, nodeStyle);
        }

        // Update hover area
        nodeElement
            .select('.hover-area')
            .attr('width', dimensions.width + 20)
            .attr('height', dimensions.height + 20)
            .attr('x', -(dimensions.width + 20) / 2)
            .attr('y', -(dimensions.height + 20) / 2);
    }

    /**
     * Apply node styling
     */
    private applyNodeStyling(element: any, style: NodeStyle): void {
        if (style.borderRadius > 0) {
            element.attr('rx', style.borderRadius).attr('ry', style.borderRadius);
        }

        if (style.borderStyle === 'dashed') {
            element.attr('stroke-dasharray', '5,5');
        } else if (style.borderStyle === 'dotted') {
            element.attr('stroke-dasharray', '2,2');
        }
    }

    /**
     * Format process variable text for display
     * Only shows colon if there's actual content to display
     */
    /**
     * Format process variable text for display
     */
    private formatProcessVariableText(variable: ProcessVariable): string {
        return variable.name || '';
    }

    /**
     * Setup controller-specific content
     */
    private setupControllerContent(shape: any, node: ExtendedNode, dimensions: any, nodeStyle: NodeStyle): void {
        const { width, height } = dimensions;

        // Check if controller is collapsed (default to collapsed)
        const isCollapsed = node.collapsed !== false; // Default to true (collapsed)

        if (isCollapsed) {
            // Collapsed state: only show name and layer icon
            this.setupLayerIcon(shape, width, height);
            this.setupCollapseIcon(shape, node, width, height, false); // false = show expand icon
            return;
        }

        // Expanded state: setup full controller content
        const padding = 20;
        const boxHeight = height - padding * 2 - 30;
        const boxWidth = (width - padding * 3) / 2;

        // Control Algorithm box (left side)
        const algoBoxX = -width / 2 + padding;
        const algoBoxY = -height / 2 + padding + 30;

        shape
            .append('rect')
            .attr('class', 'control-algorithm-box')
            .attr('width', boxWidth)
            .attr('height', boxHeight)
            .attr('x', algoBoxX)
            .attr('y', algoBoxY)
            .attr('fill', '#fff')
            .attr('stroke', nodeStyle.borderColor)
            .attr('stroke-width', 1);

        // Control Algorithm title
        shape
            .append('text')
            .attr('class', 'control-algorithm-title')
            .attr('x', algoBoxX + boxWidth / 2)
            .attr('y', algoBoxY - 10)
            .attr('text-anchor', 'middle')
            .attr('font-size', '12px')
            .attr('font-weight', 'bold')
            .attr('fill', nodeStyle.textColor)
            .style('user-select', 'none')
            .style('pointer-events', 'none')
            .text('Control Algorithm');

        // Process Model box (right side)
        const pmBoxX = algoBoxX + boxWidth + padding;
        const pmBoxY = algoBoxY;

        shape
            .append('rect')
            .attr('class', 'process-model-box')
            .attr('width', boxWidth)
            .attr('height', boxHeight)
            .attr('x', pmBoxX)
            .attr('y', pmBoxY)
            .attr('fill', '#fff')
            .attr('stroke', nodeStyle.borderColor)
            .attr('stroke-width', 1);

        // Process Model title
        shape
            .append('text')
            .attr('class', 'process-model-title')
            .attr('x', pmBoxX + boxWidth / 2)
            .attr('y', pmBoxY - 10)
            .attr('text-anchor', 'middle')
            .attr('font-size', '12px')
            .attr('font-weight', 'bold')
            .attr('fill', nodeStyle.textColor)
            .style('user-select', 'none')
            .style('pointer-events', 'none')
            .text('Process Model');

        // Render actual control algorithm content
        if (node.controlAlgorithm) {
            this.renderWrappedAlgorithmText(
                shape,
                node.controlAlgorithm,
                algoBoxX,
                algoBoxY,
                boxWidth,
                boxHeight,
                nodeStyle.textColor,
            );
        }

        // Render actual process variables content
        if (node.processVariables && node.processVariables.length > 0) {
            node.processVariables.forEach((variable, index) => {
                if (index * 18 > boxHeight - 30) return; // Don't render if it won't fit

                shape
                    .append('text')
                    .attr('class', 'process-variable')
                    .attr('x', pmBoxX + 10)
                    .attr('y', pmBoxY + 20 + index * 18)
                    .attr('text-anchor', 'start')
                    .attr('font-size', '11px')
                    .attr('fill', nodeStyle.textColor)
                    .style('user-select', 'none')
                    .style('pointer-events', 'none')
                    .text(this.formatProcessVariableText(variable));
            });
        }

        // Add layer icon
        this.setupLayerIcon(shape, width, height);

        // Add collapse icon (true = show collapse icon)
        this.setupCollapseIcon(shape, node, width, height, true);
    }

    /**
     * Setup layer icon for controller nodes
     */
    private setupLayerIcon(shape: any, width: number, height: number): void {
        // Don't show layer icons when we're already in a layer context
        if (this.isLayerContext) {
            return;
        }

        // Position in top-right corner, ensuring entire icon stays within node bounds
        const offsetFromRight = 70; // Increased to keep entire icon inside node
        const offsetFromTop = 15; // Keep close to top edge
        const iconX = width / 2 - offsetFromRight;
        const iconY = -height / 2 + offsetFromTop;

        const layerIconGroup = shape
            .append('g')
            .attr('class', 'layer-icon-group')
            .attr('transform', `translate(${iconX}, ${iconY})`)
            .style('cursor', 'pointer');

        layerIconGroup
            .append('text')
            .attr('class', 'layer-text')
            .attr('x', 0)
            .attr('y', 5)
            .attr('text-anchor', 'start')
            .attr('font-size', '13px')
            .attr('font-weight', '600')
            .attr('font-family', 'Arial, sans-serif')
            .attr('fill', '#606060')
            .style('user-select', 'none')
            .style('cursor', 'pointer')
            .text('layer 0');

        const layerIconSvg = layerIconGroup.append('g').attr('transform', 'translate(50, 0)');

        layerIconSvg
            .append('path')
            .attr(
                'd',
                'M11.99 18.54l-7.37-5.73L3 14.07l9 7 9-7-1.63-1.27L11.99 18.54zM12 16l7.36-5.73L21 9l-9-7-9 7 1.63 1.27L12 16z',
            )
            .attr('fill', '#667eea')
            .attr('transform', 'scale(0.7) translate(-12, -12)');

        layerIconGroup.append('title').text('Open Layer View');

        // Add click handler for layer modal
        layerIconGroup.on('click', (event: MouseEvent, d: ExtendedNode) => {
            event.stopPropagation();
            if (this.onLayerModalOpenCallback) {
                this.onLayerModalOpenCallback(d);
            }
        });
    }

    /**
     * Update layer icon position to maintain top-right corner location during resize
     */
    private updateLayerIconPosition(nodeElement: any, width: number, height: number): void {
        // Position in top-right corner, ensuring entire icon stays within node bounds
        const offsetFromRight = 70;
        const offsetFromTop = 15;
        const iconX = width / 2 - offsetFromRight;
        const iconY = -height / 2 + offsetFromTop;

        nodeElement.select('.layer-icon-group').attr('transform', `translate(${iconX}, ${iconY})`);
    }

    /**
     * Setup node text
     */
    private setupNodeText(nodeEnter: any): void {
        nodeEnter
            .append('text')
            .attr('class', 'main-node-text')
            .attr('text-anchor', 'middle')
            .attr('x', 0)
            .attr('y', (d: ExtendedNode) => {
                if (d.type === 'controller') {
                    const height = d.height || ControlStructureUtils.DEFAULT_NODE_HEIGHT;
                    return -height / 2 + 20;
                } else if (d.name && d.name.toLowerCase().includes('group')) {
                    // Position text at top for group nodes
                    const height = d.height || ControlStructureUtils.DEFAULT_NODE_HEIGHT;
                    return -height / 2 + 20;
                }
                return 0;
            })
            .attr('dominant-baseline', (d: ExtendedNode) =>
                d.type === 'controller' || (d.name && d.name.toLowerCase().includes('group')) ? 'auto' : 'middle',
            )
            .attr('font-size', '14px')
            .attr('font-weight', 'bold')
            .attr('fill', '#333')
            .attr('cursor', 'pointer')
            .style('user-select', 'none')
            .style('-webkit-user-select', 'none')
            .style('-moz-user-select', 'none')
            .style('-ms-user-select', 'none')
            .style('pointer-events', 'none')
            .text((d: ExtendedNode) => d.name);
    }

    /**
     * Setup resize handles with full interaction
     */
    private setupResizeHandles(nodeEnter: any): void {
        const resizeHandlesGroup = nodeEnter.append('g').attr('class', 'resize-handles').style('display', 'none');

        const resizeHandles = ControlStructureUtils.createResizeHandles();

        resizeHandles.forEach((handle) => {
            const handleElement = resizeHandlesGroup
                .append('circle')
                .attr('class', `resize-handle ${handle.position}`)
                .attr('r', ControlStructureUtils.RESIZE_HANDLE_RADIUS)
                .style('fill', '#fff')
                .style('stroke', '#666')
                .style('stroke-width', 1)
                .style('cursor', handle.cursor)
                .style('pointer-events', 'all');

            // Add resize drag behavior
            handleElement.call(
                d3
                    .drag<SVGCircleElement, ExtendedNode>()
                    .on('start', (event: any, d: ExtendedNode) => this.handleResizeStart(event, d, handle))
                    .on('drag', (event: any, d: ExtendedNode) => this.handleResize(event, d))
                    .on('end', (event: any, d: ExtendedNode) => this.handleResizeEnd(event, d)),
            );
        });

        // Initialize resize handle positions
        nodeEnter.each((d: ExtendedNode, i: number, nodes: SVGGElement[]) => {
            const width = d.width || ControlStructureUtils.DEFAULT_NODE_WIDTH;
            const height = d.height || ControlStructureUtils.DEFAULT_NODE_HEIGHT;

            this.updateResizeHandlePositions(d3.select(nodes[i]), width, height);
        });
    }

    /**
     * Update resize handle positions
     */
    private updateResizeHandlePositions(nodeElement: any, width: number, height: number): void {
        const halfWidth = width / 2;
        const halfHeight = height / 2;

        const handlePositions: { [key: string]: [number, number] } = {
            nw: [-halfWidth, -halfHeight],
            n: [0, -halfHeight],
            ne: [halfWidth, -halfHeight],
            e: [halfWidth, 0],
            se: [halfWidth, halfHeight],
            s: [0, halfHeight],
            sw: [-halfWidth, halfHeight],
            w: [-halfWidth, 0],
        };

        const resizeHandles = nodeElement.select('.resize-handles');
        Object.entries(handlePositions).forEach(([position, [x, y]]) => {
            resizeHandles.select(`.resize-handle.${position}`).attr('cx', x).attr('cy', y);
        });
    }

    /**
     * Handle resize start
     */
    private handleResizeStart(event: any, node: ExtendedNode, handle: ResizeHandle): void {
        event.sourceEvent.stopPropagation();
        event.sourceEvent.preventDefault();

        this.isResizing = true;
        this.activeResizeHandle = handle;
        this.resizeStartDimensions = {
            width: node.width || ControlStructureUtils.DEFAULT_NODE_WIDTH,
            height: node.height || ControlStructureUtils.DEFAULT_NODE_HEIGHT,
        };

        // Store initial mouse position in container coordinates
        const [startX, startY] = d3.pointer(event.sourceEvent, this.d3Elements!.container.node());
        this.resizeStartPosition = { x: startX, y: startY };

        // Store the initial node position and dimensions for proper resize calculations
        const nodeData = this.d3Elements!.simulation.nodes().find((n: any) => n.id === node.id);
        if (nodeData) {
            nodeData._initialResizeX = nodeData.x || 0;
            nodeData._initialResizeY = nodeData.y || 0;
            nodeData._initialResizeWidth = nodeData.width || ControlStructureUtils.DEFAULT_NODE_WIDTH;
            nodeData._initialResizeHeight = nodeData.height || ControlStructureUtils.DEFAULT_NODE_HEIGHT;
        }

        // Add resize-active class to the SVG element for global state
        if (this.d3Elements) {
            this.d3Elements.svg.classed('resize-active', true);
        }

        // Add a class to indicate this node is being resized
        const resizingNodeElement = this.d3Elements!.container.select(`.node[id="${node.id}"]`);
        resizingNodeElement.classed('resizing', true);
    }

    /**
     * Handle resize drag
     */
    private handleResize(event: any, node: ExtendedNode): void {
        if (!this.isResizing || !this.activeResizeHandle || !this.resizeStartDimensions || !this.resizeStartPosition)
            return;

        // Prevent event propagation to stop interference with other nodes
        event.sourceEvent.stopPropagation();
        event.sourceEvent.preventDefault();

        // Get current mouse position in container coordinates
        const [currentX, currentY] = d3.pointer(event.sourceEvent, this.d3Elements!.container.node());

        // Calculate mouse delta
        const dx = currentX - this.resizeStartPosition.x;
        const dy = currentY - this.resizeStartPosition.y;

        const handle = this.activeResizeHandle;
        let newWidth = this.resizeStartDimensions.width;
        let newHeight = this.resizeStartDimensions.height;

        // Get the node data to access initial position and current state
        const nodeData = this.d3Elements!.simulation.nodes().find((n: any) => n.id === node.id);
        if (!nodeData) return;

        let newX = nodeData._initialResizeX || 0;
        let newY = nodeData._initialResizeY || 0;

        // Update dimensions and position based on handle position - resize from the dragged side only
        switch (handle.position) {
            case 'e': // Right side - keep left edge fixed
                newWidth = Math.max(60, this.resizeStartDimensions.width + dx);
                newX = nodeData._initialResizeX + dx / 2; // Move center right to keep left edge fixed
                break;
            case 'w': // Left side - keep right edge fixed
                newWidth = Math.max(60, this.resizeStartDimensions.width - dx);
                newX = nodeData._initialResizeX + dx / 2; // Move center left to keep right edge fixed
                break;
            case 'n': // Top side - keep bottom edge fixed
                newHeight = Math.max(40, this.resizeStartDimensions.height - dy);
                newY = nodeData._initialResizeY + dy / 2; // Move center up to keep bottom edge fixed
                break;
            case 's': // Bottom side - keep top edge fixed
                newHeight = Math.max(40, this.resizeStartDimensions.height + dy);
                newY = nodeData._initialResizeY + dy / 2; // Move center down to keep top edge fixed
                break;
            case 'ne': // Top-right corner - keep bottom-left fixed
                newWidth = Math.max(60, this.resizeStartDimensions.width + dx);
                newHeight = Math.max(40, this.resizeStartDimensions.height - dy);
                newX = nodeData._initialResizeX + dx / 2;
                newY = nodeData._initialResizeY + dy / 2;
                break;
            case 'nw': // Top-left corner - keep bottom-right fixed
                newWidth = Math.max(60, this.resizeStartDimensions.width - dx);
                newHeight = Math.max(40, this.resizeStartDimensions.height - dy);
                newX = nodeData._initialResizeX + dx / 2;
                newY = nodeData._initialResizeY + dy / 2;
                break;
            case 'se': // Bottom-right corner - keep top-left fixed
                newWidth = Math.max(60, this.resizeStartDimensions.width + dx);
                newHeight = Math.max(40, this.resizeStartDimensions.height + dy);
                newX = nodeData._initialResizeX + dx / 2;
                newY = nodeData._initialResizeY + dy / 2;
                break;
            case 'sw': // Bottom-left corner - keep top-right fixed
                newWidth = Math.max(60, this.resizeStartDimensions.width - dx);
                newHeight = Math.max(40, this.resizeStartDimensions.height + dy);
                newX = nodeData._initialResizeX + dx / 2;
                newY = nodeData._initialResizeY + dy / 2;
                break;
        }

        // For controller nodes, ensure minimum dimensions only when expanded
        // Check the nodeData object for the most up-to-date collapse state
        if (nodeData.type === 'controller') {
            const isGroupNode = nodeData.name && nodeData.name.toLowerCase().includes('group');
            const isCollapsed = nodeData.collapsed !== false; // Default to true (collapsed)

            if (!isGroupNode && !isCollapsed) {
                // Only apply controller constraints to actual expanded controllers, not groups or collapsed controllers
                newWidth = Math.max(newWidth, 400);
                newHeight = Math.max(newHeight, 200);
            }
        }

        // Update the node in simulation
        const nodes = this.d3Elements!.simulation.nodes();
        const nodeIndex = nodes.findIndex((n: any) => n.id === node.id);
        if (nodeIndex !== -1) {
            nodes[nodeIndex].width = newWidth;
            nodes[nodeIndex].height = newHeight;
            nodes[nodeIndex].x = newX;
            nodes[nodeIndex].y = newY;
        }

        // Find the correct node element being resized (not just any node under the cursor)
        const resizingNodeElement = this.d3Elements!.container.select(`.node[id="${node.id}"]`);
        if (!resizingNodeElement.empty()) {
            this.updateNodeDimensions(resizingNodeElement, node, newWidth, newHeight);
        }

        // Update positions to reflect the new node position
        this.updatePositions();
    }

    /**
     * Handle resize end
     */
    private handleResizeEnd(event: any, node: ExtendedNode): void {
        if (!this.isResizing || !this.activeResizeHandle || !this.resizeStartDimensions) return;

        // Prevent event propagation
        event.sourceEvent.stopPropagation();
        event.sourceEvent.preventDefault();

        // Remove resize-active class from the SVG element
        if (this.d3Elements) {
            this.d3Elements.svg.classed('resize-active', false);
        }

        // Remove resizing class
        const resizingNodeElement = this.d3Elements!.container.select(`.node[id="${node.id}"]`);
        resizingNodeElement.classed('resizing', false);

        // Find the node in the simulation and clean up temporary properties
        const nodeData = this.d3Elements!.simulation.nodes().find((n: any) => n.id === node.id);
        if (nodeData) {
            // Call position update callback with the final position
            if (this.onNodePositionUpdateCallback) {
                this.onNodePositionUpdateCallback(node.id, nodeData.x, nodeData.y);
            }

            // Call dimensions update callback
            if (this.onNodeDimensionsUpdateCallback) {
                this.onNodeDimensionsUpdateCallback(node.id, nodeData.width, nodeData.height);
            }

            // Clean up temporary resize properties
            delete nodeData._initialResizeX;
            delete nodeData._initialResizeY;
            delete nodeData._initialResizeWidth;
            delete nodeData._initialResizeHeight;
        }

        // Reset resize state
        this.isResizing = false;
        this.activeResizeHandle = null;
        this.resizeStartDimensions = null;
        this.resizeStartPosition = null;

        // Update positions
        this.updatePositions();
    }

    /**
     * Update node dimensions visually
     */
    private updateNodeDimensions(nodeElement: any, node: ExtendedNode, newWidth: number, newHeight: number): void {
        // Check if this is a group node for styling
        const isGroupNode = node.name && node.name.toLowerCase().includes('group');
        const styleType = isGroupNode ? 'group' : node.type;
        const nodeStyle = node.style || ControlStructureUtils.getDefaultStyleForType(styleType);

        // Update main rectangle
        const mainRect = nodeElement.select('.node-shape rect');
        mainRect
            .attr('width', newWidth)
            .attr('height', newHeight)
            .attr('x', -newWidth / 2)
            .attr('y', -newHeight / 2);

        // Update text position (group nodes and controllers have text at top)
        const textYPosition = node.type === 'controller' || isGroupNode ? -newHeight / 2 + 20 : 0;

        nodeElement.select('.main-node-text').attr('y', textYPosition);

        // Update controller content if applicable (only for actual controllers, not groups)
        if (node.type === 'controller' && !isGroupNode) {
            this.updateControllerContentDimensions(nodeElement, node, newWidth, newHeight, nodeStyle);
        }

        // Update connection points
        this.updateConnectionPointPositions(nodeElement, newWidth, newHeight);

        // Update resize handles
        this.updateResizeHandlePositions(nodeElement, newWidth, newHeight);

        // Update hover area
        nodeElement
            .select('.hover-area')
            .attr('x', -newWidth / 2 - 10)
            .attr('y', -newHeight / 2 - 10)
            .attr('width', newWidth + 20)
            .attr('height', newHeight + 20);

        // Update layer icon position to maintain fixed location
        this.updateLayerIconPosition(nodeElement, newWidth, newHeight);
    }

    /**
     * Update controller content dimensions during resize
     */
    private updateControllerContentDimensions(
        nodeElement: any,
        node: ExtendedNode,
        width: number,
        height: number,
        nodeStyle: NodeStyle,
    ): void {
        // Check if controller is collapsed
        const isCollapsed = node.collapsed !== false; // Default to true (collapsed)

        // Clear existing controller content to re-render with new collapse state
        nodeElement.selectAll('.control-algorithm-box').remove();
        nodeElement.selectAll('.process-model-box').remove();
        nodeElement.selectAll('.control-algorithm-title').remove();
        nodeElement.selectAll('.process-model-title').remove();
        nodeElement.selectAll('.algorithm-line').remove();
        nodeElement.selectAll('.process-variable').remove();
        nodeElement.selectAll('.layer-icon-group').remove();
        nodeElement.selectAll('.collapse-icon-group').remove();

        if (isCollapsed) {
            // Collapsed state: only show name and layer icon
            this.setupLayerIcon(nodeElement.select('.node-shape'), width, height);
            this.setupCollapseIcon(nodeElement.select('.node-shape'), node, width, height, false); // false = show expand icon
            return;
        }

        // Expanded state: setup full controller content
        const shape = nodeElement.select('.node-shape');
        const padding = 20;
        const boxHeight = height - padding * 2 - 30;
        const boxWidth = (width - padding * 3) / 2;

        // Control Algorithm box (left side)
        const algoBoxX = -width / 2 + padding;
        const algoBoxY = -height / 2 + padding + 30;

        shape
            .append('rect')
            .attr('class', 'control-algorithm-box')
            .attr('width', boxWidth)
            .attr('height', boxHeight)
            .attr('x', algoBoxX)
            .attr('y', algoBoxY)
            .attr('fill', '#fff')
            .attr('stroke', nodeStyle.borderColor)
            .attr('stroke-width', 1);

        // Control Algorithm title
        shape
            .append('text')
            .attr('class', 'control-algorithm-title')
            .attr('x', algoBoxX + boxWidth / 2)
            .attr('y', algoBoxY - 10)
            .attr('text-anchor', 'middle')
            .attr('font-size', '12px')
            .attr('font-weight', 'bold')
            .attr('fill', nodeStyle.textColor)
            .style('user-select', 'none')
            .style('pointer-events', 'none')
            .text('Control Algorithm');

        // Process Model box (right side)
        const pmBoxX = algoBoxX + boxWidth + padding;
        const pmBoxY = algoBoxY;

        shape
            .append('rect')
            .attr('class', 'process-model-box')
            .attr('width', boxWidth)
            .attr('height', boxHeight)
            .attr('x', pmBoxX)
            .attr('y', pmBoxY)
            .attr('fill', '#fff')
            .attr('stroke', nodeStyle.borderColor)
            .attr('stroke-width', 1);

        // Process Model title
        shape
            .append('text')
            .attr('class', 'process-model-title')
            .attr('x', pmBoxX + boxWidth / 2)
            .attr('y', pmBoxY - 10)
            .attr('text-anchor', 'middle')
            .attr('font-size', '12px')
            .attr('font-weight', 'bold')
            .attr('fill', nodeStyle.textColor)
            .style('user-select', 'none')
            .style('pointer-events', 'none')
            .text('Process Model');

        // Render actual control algorithm content
        if (node.controlAlgorithm) {
            this.renderWrappedAlgorithmText(
                shape,
                node.controlAlgorithm,
                algoBoxX,
                algoBoxY,
                boxWidth,
                boxHeight,
                nodeStyle.textColor,
            );
        }

        // Render actual process variables content
        if (node.processVariables && node.processVariables.length > 0) {
            node.processVariables.forEach((variable, index) => {
                if (index * 18 > boxHeight - 30) return; // Don't render if it won't fit

                shape
                    .append('text')
                    .attr('class', 'process-variable')
                    .attr('x', pmBoxX + 10)
                    .attr('y', pmBoxY + 20 + index * 18)
                    .attr('text-anchor', 'start')
                    .attr('font-size', '11px')
                    .attr('fill', nodeStyle.textColor)
                    .style('user-select', 'none')
                    .style('pointer-events', 'none')
                    .text(this.formatProcessVariableText(variable));
            });
        }

        // Add layer icon position to maintain fixed location
        this.setupLayerIcon(shape, width, height);

        // Add collapse icon (true = show collapse icon)
        this.setupCollapseIcon(shape, node, width, height, true);
    }

    /**
     * Render wrapped algorithm text
     */
    private renderWrappedAlgorithmText(
        shape: any,
        algorithmText: string,
        algoBoxX: number,
        algoBoxY: number,
        boxWidth: number,
        boxHeight: number,
        textColor: string,
    ): void {
        if (!algorithmText) return;

        const lines = algorithmText.split('\n');
        const maxLineLength = boxWidth - 20;
        const maxLines = Math.floor((boxHeight - 30) / 18);
        let currentLineIndex = 0;
        let allTextProcessed = true;

        for (let i = 0; i < lines.length && currentLineIndex < maxLines; i++) {
            const line = lines[i];
            const lineWidth = ControlStructureUtils.measureTextDimensions(
                line,
                11,
                'Consolas, Monaco, "Courier New", monospace',
                this.d3Elements?.svg,
            ).width;

            if (lineWidth <= maxLineLength) {
                shape
                    .append('text')
                    .attr('class', 'algorithm-line')
                    .attr('x', algoBoxX + 10)
                    .attr('y', algoBoxY + 20 + currentLineIndex * 18)
                    .attr('font-family', 'Consolas, Monaco, "Courier New", monospace')
                    .attr('font-size', '11px')
                    .attr('fill', textColor)
                    .style('user-select', 'none')
                    .style('pointer-events', 'none')
                    .text(line)
                    .append('title')
                    .text(line);
                currentLineIndex++;
            } else {
                // Line wrapping logic for long lines
                const words = line.split(' ');
                let currentLine = '';
                let j = 0;

                while (j < words.length && currentLineIndex < maxLines) {
                    const testLine = currentLine + (currentLine ? ' ' : '') + words[j];
                    const testWidth = ControlStructureUtils.measureTextDimensions(
                        testLine,
                        11,
                        'Consolas, Monaco, "Courier New", monospace',
                        this.d3Elements?.svg,
                    ).width;

                    if (testWidth <= maxLineLength) {
                        currentLine = testLine;
                        j++;
                    } else {
                        if (currentLine) {
                            shape
                                .append('text')
                                .attr('class', 'algorithm-line')
                                .attr('x', algoBoxX + 10)
                                .attr('y', algoBoxY + 20 + currentLineIndex * 18)
                                .attr('font-family', 'Consolas, Monaco, "Courier New", monospace')
                                .attr('font-size', '11px')
                                .attr('fill', textColor)
                                .style('user-select', 'none')
                                .style('pointer-events', 'none')
                                .text(currentLine)
                                .append('title')
                                .text(line);
                            currentLineIndex++;
                            currentLine = '';
                        } else {
                            currentLine = words[j];
                            j++;
                        }
                    }
                }

                if (currentLine && currentLineIndex < maxLines) {
                    shape
                        .append('text')
                        .attr('class', 'algorithm-line')
                        .attr('x', algoBoxX + 10)
                        .attr('y', algoBoxY + 20 + currentLineIndex * 18)
                        .attr('font-family', 'Consolas, Monaco, "Courier New", monospace')
                        .attr('font-size', '11px')
                        .attr('fill', textColor)
                        .style('user-select', 'none')
                        .style('pointer-events', 'none')
                        .text(currentLine)
                        .append('title')
                        .text(line);
                    currentLineIndex++;
                }

                if (j < words.length || i < lines.length - 1) {
                    allTextProcessed = false;
                }
            }
        }

        // Add ellipsis if text was truncated
        if (!allTextProcessed && currentLineIndex >= maxLines) {
            const lastLineElement = shape.selectAll('.algorithm-line').nodes().pop();
            if (lastLineElement) {
                const d3LastLine = d3.select(lastLineElement);
                const lastLineText = d3LastLine.text();

                let truncatedText = lastLineText;
                while (truncatedText.length > 0) {
                    const testText = truncatedText + '...';
                    const testWidth = ControlStructureUtils.measureTextDimensions(
                        testText,
                        11,
                        'Consolas, Monaco, "Courier New", monospace',
                        this.d3Elements?.svg,
                    ).width;
                    if (testWidth <= maxLineLength) {
                        d3LastLine.text(testText);
                        break;
                    }
                    truncatedText = truncatedText.slice(0, -1);
                }

                d3LastLine.select('title').text(algorithmText);
            }
        }
    }

    /**
     * Calculate the number of connection points per side based on node dimensions
     */
    private calculateConnectionPointsPerSide(
        side: 'top' | 'right' | 'bottom' | 'left',
        width: number,
        height: number,
    ): number {
        const MIN_SPACING = 40; // Minimum spacing between connection points
        const MIN_POINTS = 1; // Minimum number of connection points per side

        let availableLength: number;

        if (side === 'top' || side === 'bottom') {
            availableLength = width;
        } else {
            availableLength = height;
        }

        // Calculate maximum number of points that can fit with minimum spacing
        const maxPoints = Math.floor(availableLength / MIN_SPACING);

        // Return at least 1 point, but not more than what fits with proper spacing
        return Math.max(MIN_POINTS, Math.min(maxPoints, Math.floor(availableLength / MIN_SPACING)));
    }

    /**
     * Calculate the position of a connection point on a specific side
     */
    private calculateConnectionPointPosition(
        side: 'top' | 'right' | 'bottom' | 'left',
        index: number,
        totalPoints: number,
        width: number,
        height: number,
    ): { x: number; y: number } {
        const halfWidth = width / 2;
        const halfHeight = height / 2;

        switch (side) {
            case 'top':
                if (totalPoints === 1) {
                    return { x: 0, y: -halfHeight };
                }
                const topSpacing = width / (totalPoints + 1);
                return { x: -halfWidth + topSpacing * (index + 1), y: -halfHeight };

            case 'bottom':
                if (totalPoints === 1) {
                    return { x: 0, y: halfHeight };
                }
                const bottomSpacing = width / (totalPoints + 1);
                return { x: -halfWidth + bottomSpacing * (index + 1), y: halfHeight };

            case 'left':
                if (totalPoints === 1) {
                    return { x: -halfWidth, y: 0 };
                }
                const leftSpacing = height / (totalPoints + 1);
                return { x: -halfWidth, y: -halfHeight + leftSpacing * (index + 1) };

            case 'right':
                if (totalPoints === 1) {
                    return { x: halfWidth, y: 0 };
                }
                const rightSpacing = height / (totalPoints + 1);
                return { x: halfWidth, y: -halfHeight + rightSpacing * (index + 1) };

            default:
                return { x: 0, y: 0 };
        }
    }

    /**
     * Setup connection points with interactive drawing
     */
    private setupConnectionPoints(nodeEnter: any): void {
        // Don't add connection points to group nodes

        // Initialize connection point positions only for non-group nodes
        nodeEnter
            .filter((d: ExtendedNode) => !(d.name && d.name.toLowerCase().includes('group')))
            .each((d: ExtendedNode, i: number, nodes: SVGGElement[]) => {
                const width = d.width || ControlStructureUtils.DEFAULT_NODE_WIDTH;
                const height = d.height || ControlStructureUtils.DEFAULT_NODE_HEIGHT;

                this.createConnectionPointsForNode(d3.select(nodes[i]), width, height);
            });
    }

    /**
     * Create connection points for a specific node
     */
    private createConnectionPointsForNode(nodeElement: any, width: number, height: number): void {
        const connectionPointsGroup = nodeElement.select('.connection-points-group');
        if (connectionPointsGroup.empty()) {
            return;
        }

        // Clear existing connection points
        connectionPointsGroup.selectAll('.connection-point').remove();

        const sides = ['top', 'right', 'bottom', 'left'] as const;

        sides.forEach((side) => {
            const pointsCount = this.calculateConnectionPointsPerSide(side, width, height);

            for (let index = 0; index < pointsCount; index++) {
                const position = this.calculateConnectionPointPosition(side, index, pointsCount, width, height);

                const pointGroup = connectionPointsGroup
                    .append('g')
                    .attr('class', `connection-point connection-point-${side} connection-point-${side}-${index}`)
                    .attr('transform', `translate(${position.x}, ${position.y})`)
                    .datum({ position: side, x: position.x, y: position.y, index });

                // Visible connection handle
                pointGroup
                    .append('circle')
                    .attr('class', 'connection-handle')
                    .attr('r', 5)
                    .style('fill', '#2196f3')
                    .style('stroke', '#fff')
                    .style('stroke-width', 3)
                    .style('opacity', 0)
                    .style('cursor', 'crosshair')
                    .style('pointer-events', 'all');

                // Larger invisible hit area
                pointGroup
                    .append('circle')
                    .attr('class', 'connection-hit-area')
                    .attr('r', 12)
                    .style('fill', 'transparent')
                    .style('cursor', 'crosshair')
                    .style('pointer-events', 'all');

                // Setup interactive events
                pointGroup
                    .on('mouseenter', () => {
                        // Connection point visibility is now handled by node hover
                        // Just ensure this specific point is highlighted
                        pointGroup.select('.connection-handle').style('opacity', 1);
                    })
                    .on('mouseleave', () => {
                        // Do nothing - let node mouseleave handle visibility
                    })
                    .on('mousedown', (event: any, d: ConnectionPoint) => {
                        event.stopPropagation();
                        this.startConnectionDrawing(event, d);
                    });
            }
        });
    }

    /**
     * Update connection point positions based on node dimensions
     */
    private updateConnectionPointPositions(nodeElement: any, width: number, height: number): void {
        // Check if this node has connection points (group nodes don't)
        const connectionPointsGroup = nodeElement.select('.connection-points-group');
        if (connectionPointsGroup.empty()) {
            return; // No connection points to update
        }

        // Recreate connection points with new dimensions
        this.createConnectionPointsForNode(nodeElement, width, height);
    }

    /**
     * Get actual connection point on node boundary
     */
    private getActualConnectionPoint(
        node: ExtendedNode,
        connectionPoint: ConnectionPoint,
        nodeWidth: number,
        nodeHeight: number,
    ): { x: number; y: number } {
        const halfWidth = nodeWidth / 2;
        const halfHeight = nodeHeight / 2;
        const margin = 2; // Small margin to ensure connection is outside the border

        let x = node.x || 0;
        let y = node.y || 0;

        switch (connectionPoint.position) {
            case 'top':
                x = (node.x || 0) + (connectionPoint.x || 0);
                y = (node.y || 0) - halfHeight - margin;
                break;
            case 'right':
                x = (node.x || 0) + halfWidth + margin;
                y = (node.y || 0) + (connectionPoint.y || 0);
                break;
            case 'bottom':
                x = (node.x || 0) + (connectionPoint.x || 0);
                y = (node.y || 0) + halfHeight + margin;
                break;
            case 'left':
                x = (node.x || 0) - halfWidth - margin;
                y = (node.y || 0) + (connectionPoint.y || 0);
                break;
        }

        return { x, y };
    }

    /**
     * Calculate link path with complex routing
     */
    private calculateLinkPath(link: any): string {
        if (!link.source || !link.target) return '';

        const sourceNode =
            typeof link.source === 'string'
                ? this.d3Elements!.simulation.nodes().find((n: any) => n.id === link.source)
                : link.source;

        const targetNode =
            typeof link.target === 'string'
                ? this.d3Elements!.simulation.nodes().find((n: any) => n.id === link.target)
                : link.target;

        if (!sourceNode || !targetNode) return '';

        // Use default connection points if not specified
        const sourceWidth = sourceNode.width || ControlStructureUtils.DEFAULT_NODE_WIDTH;
        const sourceHeight = sourceNode.height || ControlStructureUtils.DEFAULT_NODE_HEIGHT;
        const targetWidth = targetNode.width || ControlStructureUtils.DEFAULT_NODE_WIDTH;
        const targetHeight = targetNode.height || ControlStructureUtils.DEFAULT_NODE_HEIGHT;

        const sourcePoint = link.sourcePoint || {
            x: sourceWidth / 2,
            y: 0,
            position: 'right',
        };
        const targetPoint = link.targetPoint || {
            x: -targetWidth / 2,
            y: 0,
            position: 'left',
        };

        // Check if the link has custom route data saved
        if (link.route && Array.isArray(link.route) && link.route.length >= 2) {
            // Use the saved custom route but update endpoints to follow current node positions
            const currentSourcePoint = this.getActualConnectionPoint(
                sourceNode,
                sourcePoint,
                sourceWidth,
                sourceHeight,
            );
            const currentTargetPoint = this.getActualConnectionPoint(
                targetNode,
                targetPoint,
                targetWidth,
                targetHeight,
            );

            // Calculate how much the nodes have moved since the route was created
            const originalSourcePoint = link.route[0];
            const originalTargetPoint = link.route[link.route.length - 1];

            const sourceDelta = {
                x: currentSourcePoint.x - originalSourcePoint.x,
                y: currentSourcePoint.y - originalSourcePoint.y,
            };

            const targetDelta = {
                x: currentTargetPoint.x - originalTargetPoint.x,
                y: currentTargetPoint.y - originalTargetPoint.y,
            };

            // Create updated route with adjusted bend points
            const updatedRoute = [...link.route];
            updatedRoute[0] = currentSourcePoint;
            updatedRoute[updatedRoute.length - 1] = currentTargetPoint;

            // Update intermediate bend points based on node movement
            // Use a weighted approach: points closer to source move more with source, points closer to target move more with target
            for (let i = 1; i < updatedRoute.length - 1; i++) {
                const originalPoint = link.route[i];

                // Calculate weight based on position along the route (0 = source, 1 = target)
                const weight = i / (link.route.length - 1);

                // Apply weighted movement: closer to source = more source movement, closer to target = more target movement
                updatedRoute[i] = {
                    x: originalPoint.x + sourceDelta.x * (1 - weight) + targetDelta.x * weight,
                    y: originalPoint.y + sourceDelta.y * (1 - weight) + targetDelta.y * weight,
                };
            }

            let path = `M${updatedRoute[0].x},${updatedRoute[0].y}`;
            for (let i = 1; i < updatedRoute.length; i++) {
                path += `L${updatedRoute[i].x},${updatedRoute[i].y}`;
            }
            return path;
        }

        // Check for multiple connections between the same points and apply offset
        const connectionOffset = this.calculateConnectionOffset(link);
        const offsetSourcePoint = this.applyConnectionOffset(sourcePoint, connectionOffset, 'source');
        const offsetTargetPoint = this.applyConnectionOffset(targetPoint, connectionOffset, 'target');

        // Get L-shaped routing with obstacle avoidance using offset points
        const routingPoints = this.calculateLShapedRouteWithOffset(
            sourceNode,
            targetNode,
            offsetSourcePoint,
            offsetTargetPoint,
        );

        // ALWAYS use the calculated routing points - never fall back to direct path
        if (routingPoints.length === 0) {
            console.warn('No routing points generated, using minimal L-path');
            // Generate a minimal L-shaped path as emergency fallback
            const actualSourcePoint = this.getActualConnectionPoint(
                sourceNode,
                offsetSourcePoint,
                sourceWidth,
                sourceHeight,
            );
            const actualTargetPoint = this.getActualConnectionPoint(
                targetNode,
                offsetTargetPoint,
                targetWidth,
                targetHeight,
            );

            const fallbackPoints = this.generateLPath(
                actualSourcePoint,
                actualTargetPoint,
                offsetSourcePoint.position,
                offsetTargetPoint.position,
                50,
            );

            let path = `M${fallbackPoints[0].x},${fallbackPoints[0].y}`;
            for (let i = 1; i < fallbackPoints.length; i++) {
                path += `L${fallbackPoints[i].x},${fallbackPoints[i].y}`;
            }
            return path;
        }

        // Create simple path (no smooth corners for draw.io style)
        let path = `M${routingPoints[0].x},${routingPoints[0].y}`;
        for (let i = 1; i < routingPoints.length; i++) {
            path += `L${routingPoints[i].x},${routingPoints[i].y}`;
        }
        return path;
    }

    /**
     * Calculate offset for multiple connections between same points
     */
    private calculateConnectionOffset(currentLink: any): number {
        if (!this.d3Elements) return 0;

        // Get all links
        const allLinks = this.d3Elements.container.selectAll('.link').data();

        // Find connections that share the same source/target nodes and connection points
        const samePointConnections = allLinks.filter((link: any) => {
            if (link.id === currentLink.id) return false;

            const hasSameNodes =
                (link.source === currentLink.source && link.target === currentLink.target) ||
                ((typeof link.source === 'object' ? link.source.id : link.source) ===
                    (typeof currentLink.source === 'object' ? currentLink.source.id : currentLink.source) &&
                    (typeof link.target === 'object' ? link.target.id : link.target) ===
                        (typeof currentLink.target === 'object' ? currentLink.target.id : currentLink.target));

            if (!hasSameNodes) return false;

            // Check if they use the same connection points
            const linkSourcePoint = link.sourcePoint || { position: 'right' };
            const linkTargetPoint = link.targetPoint || { position: 'left' };
            const currentSourcePoint = currentLink.sourcePoint || { position: 'right' };
            const currentTargetPoint = currentLink.targetPoint || { position: 'left' };

            return (
                linkSourcePoint.position === currentSourcePoint.position &&
                linkTargetPoint.position === currentTargetPoint.position
            );
        });

        if (samePointConnections.length === 0) return 0;

        // Create an ordered list including the current link
        const allSamePointConnections = [...samePointConnections, currentLink];

        // Sort by link ID to ensure consistent ordering
        allSamePointConnections.sort((a, b) => a.id.localeCompare(b.id));

        // Find the index of the current link
        const currentIndex = allSamePointConnections.findIndex((link) => link.id === currentLink.id);

        // Calculate offset: center the connections around 0
        const totalConnections = allSamePointConnections.length;
        const spacing = 15; // pixels between connections
        const totalWidth = (totalConnections - 1) * spacing;
        const startOffset = -totalWidth / 2;

        return startOffset + currentIndex * spacing;
    }

    /**
     * Apply offset to a connection point
     */
    private applyConnectionOffset(
        point: ConnectionPoint,
        offset: number,
        pointType: 'source' | 'target',
    ): ConnectionPoint {
        if (offset === 0) return point;

        // Apply offset perpendicular to the connection direction
        const offsetPoint = { ...point };

        switch (point.position) {
            case 'top':
            case 'bottom':
                // For vertical connections, offset horizontally
                offsetPoint.x = (offsetPoint.x || 0) + offset;
                break;
            case 'left':
            case 'right':
                // For horizontal connections, offset vertically
                offsetPoint.y = (offsetPoint.y || 0) + offset;
                break;
        }

        return offsetPoint;
    }

    /**
     * Calculate L-shaped routing with offset points
     */
    private calculateLShapedRouteWithOffset(
        sourceNode: any,
        targetNode: any,
        sourcePoint: ConnectionPoint,
        targetPoint: ConnectionPoint,
    ): { x: number; y: number }[] {
        // Get actual node dimensions
        const sourceWidth = sourceNode.width || ControlStructureUtils.DEFAULT_NODE_WIDTH;
        const sourceHeight = sourceNode.height || ControlStructureUtils.DEFAULT_NODE_HEIGHT;
        const targetWidth = targetNode.width || ControlStructureUtils.DEFAULT_NODE_WIDTH;
        const targetHeight = targetNode.height || ControlStructureUtils.DEFAULT_NODE_HEIGHT;

        // Calculate connection points on the actual node boundaries with offset
        const actualSourcePoint = this.getActualConnectionPoint(sourceNode, sourcePoint, sourceWidth, sourceHeight);
        const actualTargetPoint = this.getActualConnectionPoint(targetNode, targetPoint, targetWidth, targetHeight);

        // Get all other nodes as obstacles
        const obstacles = this.getAllObstacles(sourceNode.id, targetNode.id);

        // Calculate the optimal routing
        const routingPoints = this.calculateOptimalRoute(
            actualSourcePoint,
            actualTargetPoint,
            sourcePoint.position,
            targetPoint.position,
            obstacles,
        );

        return routingPoints;
    }

    /**
     * Get all nodes as obstacles except source and target
     */
    private getAllObstacles(
        sourceNodeId: string,
        targetNodeId: string,
    ): { x: number; y: number; width: number; height: number; id: string }[] {
        if (!this.d3Elements) return [];

        const obstacles: { x: number; y: number; width: number; height: number; id: string }[] = [];
        const padding = 20; // Padding around obstacles

        this.d3Elements.simulation.nodes().forEach((node: any) => {
            if (node.id !== sourceNodeId && node.id !== targetNodeId) {
                const width = node.width || ControlStructureUtils.DEFAULT_NODE_WIDTH;
                const height = node.height || ControlStructureUtils.DEFAULT_NODE_HEIGHT;
                const x = (node.x || 0) - width / 2 - padding;
                const y = (node.y || 0) - height / 2 - padding;

                obstacles.push({
                    x,
                    y,
                    width: width + padding * 2,
                    height: height + padding * 2,
                    id: node.id,
                });
            }
        });

        return obstacles;
    }

    /**
     * Calculate optimal route with proper obstacle avoidance
     */
    private calculateOptimalRoute(
        startPoint: { x: number; y: number },
        endPoint: { x: number; y: number },
        startSide: 'top' | 'right' | 'bottom' | 'left',
        endSide: 'top' | 'right' | 'bottom' | 'left',
        obstacles: { x: number; y: number; width: number; height: number; id: string }[],
    ): { x: number; y: number }[] {
        // Determine routing preference based on connection sides
        const preferVerticalFirst = startSide === 'top' || startSide === 'bottom';

        // Try the preferred routing first
        let route = preferVerticalFirst
            ? this.tryVerticalFirstRoute(startPoint, endPoint, startSide, endSide, obstacles)
            : this.tryHorizontalFirstRoute(startPoint, endPoint, startSide, endSide, obstacles);

        // If preferred route fails, try the alternative
        if (!route) {
            route = preferVerticalFirst
                ? this.tryHorizontalFirstRoute(startPoint, endPoint, startSide, endSide, obstacles)
                : this.tryVerticalFirstRoute(startPoint, endPoint, startSide, endSide, obstacles);
        }

        // If both fail, use extended routing with larger clearance
        if (!route) {
            route = this.calculateExtendedRoute(startPoint, endPoint, startSide, endSide, obstacles);
        }

        return route || [startPoint, endPoint]; // Fallback to direct line
    }

    /**
     * Try vertical-first routing (up/down then horizontal)
     */
    private tryVerticalFirstRoute(
        startPoint: { x: number; y: number },
        endPoint: { x: number; y: number },
        startSide: 'top' | 'right' | 'bottom' | 'left',
        endSide: 'top' | 'right' | 'bottom' | 'left',
        obstacles: { x: number; y: number; width: number; height: number; id: string }[],
    ): { x: number; y: number }[] | null {
        const clearance = 30;
        const points: { x: number; y: number }[] = [];

        points.push(startPoint);

        // Step 1: Move vertically away from source
        let verticalOffset = clearance;
        if (startSide === 'top') verticalOffset = -clearance;
        else if (startSide === 'bottom') verticalOffset = clearance;
        else verticalOffset = 0; // For side connections, no initial vertical move

        if (verticalOffset !== 0) {
            const verticalPoint = { x: startPoint.x, y: startPoint.y + verticalOffset };
            points.push(verticalPoint);
        }

        // Step 2: Move horizontally toward target
        const currentPoint = points[points.length - 1];
        const horizontalPoint = { x: endPoint.x, y: currentPoint.y };

        // Only add if it's different from current point
        if (horizontalPoint.x !== currentPoint.x) {
            points.push(horizontalPoint);
        }

        // Step 3: Move vertically to target
        if (horizontalPoint.y !== endPoint.y) {
            points.push({ x: endPoint.x, y: endPoint.y });
        }

        // Check if this path intersects any obstacles
        if (this.routeIntersectsObstacles(points, obstacles)) {
            return null;
        }

        return points;
    }

    /**
     * Try horizontal-first routing (left/right then vertical)
     */
    private tryHorizontalFirstRoute(
        startPoint: { x: number; y: number },
        endPoint: { x: number; y: number },
        startSide: 'top' | 'right' | 'bottom' | 'left',
        endSide: 'top' | 'right' | 'bottom' | 'left',
        obstacles: { x: number; y: number; width: number; height: number; id: string }[],
    ): { x: number; y: number }[] | null {
        const clearance = 30;
        const points: { x: number; y: number }[] = [];

        points.push(startPoint);

        // Step 1: Move horizontally away from source
        let horizontalOffset = clearance;
        if (startSide === 'left') horizontalOffset = -clearance;
        else if (startSide === 'right') horizontalOffset = clearance;
        else horizontalOffset = 0; // For top/bottom connections, no initial horizontal move

        if (horizontalOffset !== 0) {
            const horizontalPoint = { x: startPoint.x + horizontalOffset, y: startPoint.y };
            points.push(horizontalPoint);
        }

        // Step 2: Move vertically toward target
        const currentPoint = points[points.length - 1];
        const verticalPoint = { x: currentPoint.x, y: endPoint.y };

        // Only add if it's different from current point
        if (verticalPoint.y !== currentPoint.y) {
            points.push(verticalPoint);
        }

        // Step 3: Move horizontally to target
        if (verticalPoint.x !== endPoint.x) {
            points.push({ x: endPoint.x, y: endPoint.y });
        }

        // Check if this path intersects any obstacles
        if (this.routeIntersectsObstacles(points, obstacles)) {
            return null;
        }

        return points;
    }

    /**
     * Calculate extended route with larger clearance when normal routes fail
     */
    private calculateExtendedRoute(
        startPoint: { x: number; y: number },
        endPoint: { x: number; y: number },
        startSide: 'top' | 'right' | 'bottom' | 'left',
        endSide: 'top' | 'right' | 'bottom' | 'left',
        obstacles: { x: number; y: number; width: number; height: number; id: string }[],
    ): { x: number; y: number }[] {
        // Try with increasingly larger clearances
        for (let clearance = 50; clearance <= 150; clearance += 25) {
            // Try vertical first with larger clearance
            const verticalRoute = this.tryVerticalRouteWithClearance(
                startPoint,
                endPoint,
                startSide,
                clearance,
                obstacles,
            );
            if (verticalRoute && !this.routeIntersectsObstacles(verticalRoute, obstacles)) {
                return verticalRoute;
            }

            // Try horizontal first with larger clearance
            const horizontalRoute = this.tryHorizontalRouteWithClearance(
                startPoint,
                endPoint,
                startSide,
                clearance,
                obstacles,
            );
            if (horizontalRoute && !this.routeIntersectsObstacles(horizontalRoute, obstacles)) {
                return horizontalRoute;
            }
        }

        // Last resort: simple L-path
        return [startPoint, { x: startPoint.x, y: endPoint.y }, endPoint];
    }

    /**
     * Try vertical route with specific clearance
     */
    private tryVerticalRouteWithClearance(
        startPoint: { x: number; y: number },
        endPoint: { x: number; y: number },
        startSide: 'top' | 'right' | 'bottom' | 'left',
        clearance: number,
        obstacles: { x: number; y: number; width: number; height: number; id: string }[],
    ): { x: number; y: number }[] {
        const points: { x: number; y: number }[] = [];
        points.push(startPoint);

        // Move vertically with clearance
        let verticalY = startPoint.y;
        if (startSide === 'top') verticalY = startPoint.y - clearance;
        else if (startSide === 'bottom') verticalY = startPoint.y + clearance;

        if (verticalY !== startPoint.y) {
            points.push({ x: startPoint.x, y: verticalY });
            points.push({ x: endPoint.x, y: verticalY });
        } else {
            points.push({ x: endPoint.x, y: startPoint.y });
        }

        points.push(endPoint);
        return points;
    }

    /**
     * Try horizontal route with specific clearance
     */
    private tryHorizontalRouteWithClearance(
        startPoint: { x: number; y: number },
        endPoint: { x: number; y: number },
        startSide: 'top' | 'right' | 'bottom' | 'left',
        clearance: number,
        obstacles: { x: number; y: number; width: number; height: number; id: string }[],
    ): { x: number; y: number }[] {
        const points: { x: number; y: number }[] = [];
        points.push(startPoint);

        // Move horizontally with clearance
        let horizontalX = startPoint.x;
        if (startSide === 'left') horizontalX = startPoint.x - clearance;
        else if (startSide === 'right') horizontalX = startPoint.x + clearance;

        if (horizontalX !== startPoint.x) {
            points.push({ x: horizontalX, y: startPoint.y });
            points.push({ x: horizontalX, y: endPoint.y });
        } else {
            points.push({ x: startPoint.x, y: endPoint.y });
        }

        points.push(endPoint);
        return points;
    }

    /**
     * Check if a route intersects any obstacles
     */
    private routeIntersectsObstacles(
        points: { x: number; y: number }[],
        obstacles: { x: number; y: number; width: number; height: number; id: string }[],
    ): boolean {
        for (let i = 0; i < points.length - 1; i++) {
            const segment = { start: points[i], end: points[i + 1] };

            for (const obstacle of obstacles) {
                if (this.lineIntersectsRectangle(segment.start, segment.end, obstacle)) {
                    return true;
                }
            }
        }
        return false;
    }

    /**
     * Generate L-shaped path with specified segment length
     */
    private generateLPath(
        startPoint: { x: number; y: number },
        endPoint: { x: number; y: number },
        startSide: 'top' | 'right' | 'bottom' | 'left',
        endSide: 'top' | 'right' | 'bottom' | 'left',
        segmentLength: number,
    ): { x: number; y: number }[] {
        const points: { x: number; y: number }[] = [];

        points.push(startPoint);

        // Create first leg away from source
        const firstLeg = this.getFirstLegPoint(startPoint, startSide, segmentLength);
        points.push(firstLeg);

        // Create last leg toward target
        const lastLeg = this.getLastLegPoint(endPoint, endSide, segmentLength);

        // Connect with L-shape based on routing preference
        if (this.shouldRouteHorizontalFirst(startSide, endSide)) {
            // Horizontal first: go from firstLeg horizontally to target column, then vertically
            points.push({ x: lastLeg.x, y: firstLeg.y });
        } else {
            // Vertical first: go from firstLeg vertically to target row, then horizontally
            points.push({ x: firstLeg.x, y: lastLeg.y });
        }

        points.push(lastLeg);
        points.push(endPoint);

        return points;
    }

    /**
     * Generate L-shaped path with opposite routing direction
     */
    private generateLPathOpposite(
        startPoint: { x: number; y: number },
        endPoint: { x: number; y: number },
        startSide: 'top' | 'right' | 'bottom' | 'left',
        endSide: 'top' | 'right' | 'bottom' | 'left',
        segmentLength: number,
    ): { x: number; y: number }[] {
        const points: { x: number; y: number }[] = [];

        points.push(startPoint);

        // Create first leg away from source
        const firstLeg = this.getFirstLegPoint(startPoint, startSide, segmentLength);
        points.push(firstLeg);

        // Create last leg toward target
        const lastLeg = this.getLastLegPoint(endPoint, endSide, segmentLength);

        // Connect with OPPOSITE L-shape routing
        if (!this.shouldRouteHorizontalFirst(startSide, endSide)) {
            // Horizontal first (opposite of normal preference)
            points.push({ x: lastLeg.x, y: firstLeg.y });
        } else {
            // Vertical first (opposite of normal preference)
            points.push({ x: firstLeg.x, y: lastLeg.y });
        }

        points.push(lastLeg);
        points.push(endPoint);

        return points;
    }

    /**
     * Check if path intersects obstacles
     */
    private pathIntersectsObstacles(
        path: { x: number; y: number }[],
        obstacles: { x: number; y: number; width: number; height: number; id: string }[],
    ): boolean {
        for (let i = 0; i < path.length - 1; i++) {
            const segment = { start: path[i], end: path[i + 1] };

            for (const obstacle of obstacles) {
                if (this.lineIntersectsRectangle(segment.start, segment.end, obstacle)) {
                    return true;
                }
            }
        }
        return false;
    }

    /**
     * Check if line segment intersects rectangle
     */
    private lineIntersectsRectangle(
        lineStart: { x: number; y: number },
        lineEnd: { x: number; y: number },
        rect: { x: number; y: number; width: number; height: number },
    ): boolean {
        // Check if line endpoints are inside rectangle
        if (this.pointInRectangle(lineStart, rect) || this.pointInRectangle(lineEnd, rect)) {
            return true;
        }

        // Check intersection with each edge of rectangle
        const rectEdges = [
            { start: { x: rect.x, y: rect.y }, end: { x: rect.x + rect.width, y: rect.y } }, // Top
            { start: { x: rect.x + rect.width, y: rect.y }, end: { x: rect.x + rect.width, y: rect.y + rect.height } }, // Right
            { start: { x: rect.x + rect.width, y: rect.y + rect.height }, end: { x: rect.x, y: rect.y + rect.height } }, // Bottom
            { start: { x: rect.x, y: rect.y + rect.height }, end: { x: rect.x, y: rect.y } }, // Left
        ];

        return rectEdges.some((edge) => this.linesIntersect(lineStart, lineEnd, edge.start, edge.end));
    }

    /**
     * Check if point is inside rectangle
     */
    private pointInRectangle(
        point: { x: number; y: number },
        rect: { x: number; y: number; width: number; height: number },
    ): boolean {
        return (
            point.x >= rect.x && point.x <= rect.x + rect.width && point.y >= rect.y && point.y <= rect.y + rect.height
        );
    }

    /**
     * Check if two line segments intersect
     */
    private linesIntersect(
        line1Start: { x: number; y: number },
        line1End: { x: number; y: number },
        line2Start: { x: number; y: number },
        line2End: { x: number; y: number },
    ): boolean {
        const denom =
            (line2End.y - line2Start.y) * (line1End.x - line1Start.x) -
            (line2End.x - line2Start.x) * (line1End.y - line1Start.y);

        if (Math.abs(denom) < 1e-10) return false; // Lines are parallel

        const ua =
            ((line2End.x - line2Start.x) * (line1Start.y - line2Start.y) -
                (line2End.y - line2Start.y) * (line1Start.x - line2Start.x)) /
            denom;
        const ub =
            ((line1End.x - line1Start.x) * (line1Start.y - line2Start.y) -
                (line1End.y - line1Start.y) * (line1Start.x - line2Start.x)) /
            denom;

        return ua >= 0 && ua <= 1 && ub >= 0 && ub <= 1;
    }

    /**
     * Get first leg point coming out of source
     */
    private getFirstLegPoint(
        startPoint: { x: number; y: number },
        startSide: string,
        minLength: number,
    ): { x: number; y: number } {
        switch (startSide) {
            case 'right':
                return { x: startPoint.x + minLength, y: startPoint.y };
            case 'left':
                return { x: startPoint.x - minLength, y: startPoint.y };
            case 'top':
                return { x: startPoint.x, y: startPoint.y - minLength };
            case 'bottom':
                return { x: startPoint.x, y: startPoint.y + minLength };
            default:
                return startPoint;
        }
    }

    /**
     * Get last leg point going into target
     */
    private getLastLegPoint(
        endPoint: { x: number; y: number },
        endSide: string,
        minLength: number,
    ): { x: number; y: number } {
        switch (endSide) {
            case 'right':
                return { x: endPoint.x + minLength, y: endPoint.y };
            case 'left':
                return { x: endPoint.x - minLength, y: endPoint.y };
            case 'top':
                return { x: endPoint.x, y: endPoint.y - minLength };
            case 'bottom':
                return { x: endPoint.x, y: endPoint.y + minLength };
            default:
                return endPoint;
        }
    }

    /**
     * Determine routing direction
     */
    private shouldRouteHorizontalFirst(startSide: string, endSide: string): boolean {
        return (startSide === 'left' || startSide === 'right') && (endSide === 'top' || endSide === 'bottom');
    }

    /**
     * Apply node style to visual elements
     */
    applyNodeStyle(nodeId: string, style: NodeStyle): void {
        if (!this.d3Elements) return;

        const nodeElement = this.d3Elements.container.select(`.node[id="${nodeId}"]`);
        if (nodeElement.empty()) return;

        const node = this.d3Elements.simulation.nodes().find((n: any) => n.id === nodeId);
        if (!node) return;

        // Check if this is a group node
        const isGroupNode = node.name && node.name.toLowerCase().includes('group');

        // Apply styling to main rectangle
        const mainRect = nodeElement.select('.node-shape rect');
        mainRect
            .attr('fill', style.fillColor)
            .attr('stroke', style.borderColor)
            .attr('stroke-width', style.borderWidth);

        this.applyNodeStyling(mainRect, style);

        // Update text styling
        nodeElement
            .select('.main-node-text')
            .attr('fill', style.textColor)
            .attr('font-size', `${style.fontSize}px`)
            .attr('font-weight', style.fontWeight)
            .attr('font-style', style.fontStyle);

        // Update controller-specific styling (only for actual controllers, not groups)
        if (node.type === 'controller' && !isGroupNode) {
            nodeElement.selectAll('.control-algorithm-box, .process-model-box').attr('stroke', style.borderColor);

            nodeElement
                .selectAll('.control-algorithm-title, .process-model-title')
                .attr('fill', style.textColor)
                .attr('font-weight', style.fontWeight)
                .attr('font-style', style.fontStyle);

            nodeElement.selectAll('.algorithm-line, .process-variable').attr('fill', style.textColor);
        }
    }

    /**
     * Delete nodes by IDs
     */
    deleteNodes(nodeIds: string[]): void {
        if (!this.d3Elements) return;

        // Remove nodes from selection
        nodeIds.forEach((id) => this.selectedNodeIds.delete(id));

        // Remove visual elements
        nodeIds.forEach((nodeId) => {
            this.d3Elements!.container.selectAll('.nodes-group .node')
                .filter((d: any) => d.id === nodeId)
                .remove();
        });

        // Update simulation
        const remainingNodes = this.d3Elements.simulation.nodes().filter((n: any) => !nodeIds.includes(n.id));
        this.d3Elements.simulation.nodes(remainingNodes);

        if (this.onSelectionChangeCallback) {
            this.onSelectionChangeCallback(new Set(this.selectedNodeIds));
        }
    }

    /**
     * Update positions of all elements
     */
    updatePositions(): void {
        if (!this.d3Elements) return;

        const { container } = this.d3Elements;

        // Update node positions
        container.selectAll('.nodes-group .node').attr('transform', (d: any) => {
            const x = typeof d.x === 'number' ? d.x : 0;
            const y = typeof d.y === 'number' ? d.y : 0;
            return `translate(${x},${y})`;
        });

        // Update link paths
        this.updateLinkPaths();
    }

    /**
     * Update link paths with routing
     */
    private updateLinkPaths(): void {
        if (!this.d3Elements) return;

        // Ensure markers exist before updating paths
        const defs = this.d3Elements.svg.select('defs');
        if (!defs.empty()) {
            this.ensureArrowMarkers(defs);
        }

        // Update invisible hit areas (no arrow markers)
        this.d3Elements.container
            .selectAll('.links-group .link-hit-area')
            .attr('d', (d: any) => {
                const path = this.calculateLinkPath(d);
                return path;
            })
            .attr('marker-end', null) // Explicitly ensure no arrow markers
            .attr('marker-start', null); // Explicitly ensure no arrow markers

        // Update visible paths (with arrow markers)
        this.d3Elements.container
            .selectAll('.links-group .link-path')
            .attr('d', (d: any) => {
                const path = this.calculateLinkPath(d);
                return path;
            })
            .attr('marker-end', (d: Link) => `url(#arrow-${d.type})`);

        // Update link labels
        this.updateLinkLabels();
    }

    /**
     * Update link label positions
     */
    private updateLinkLabels(): void {
        if (!this.d3Elements) return;

        this.d3Elements.container.selectAll('.links-group .link').each((d: any, i: number, nodes: any[]) => {
            const linkElement = d3.select(nodes[i]);
            const path = linkElement.select('.link-path').node() as SVGPathElement;
            if (path && d.label) {
                const pathLength = path.getTotalLength();
                const midPoint = path.getPointAtLength(pathLength / 2);

                // Calculate label offset for multiple connections
                const labelOffset = this.calculateLabelOffset(d);

                const textElement = linkElement.select('.link-label');
                const bgElement = linkElement.select('.link-label-bg');

                // For multiple connections from the same edge, stack labels vertically below the connection
                let offsetX = 0;
                let offsetY = labelOffset; // Simple vertical offset

                // Position text with offset - stack labels below the connection line
                textElement.attr('x', midPoint.x + offsetX).attr('y', midPoint.y + offsetY - 5); // Adjust baseline position

                // Calculate text dimensions for background rectangle
                const textNode = textElement.node() as SVGTextElement;
                if (textNode) {
                    const bbox = textNode.getBBox();
                    const padding = 4;

                    // Position and size background rectangle with offset
                    bgElement
                        .attr('x', bbox.x - padding)
                        .attr('y', bbox.y - padding)
                        .attr('width', bbox.width + padding * 2)
                        .attr('height', bbox.height + padding * 2)
                        .style('display', null);
                }
            } else {
                // Hide background if no label
                linkElement.select('.link-label-bg').style('display', 'none');
            }
        });
    }

    /**
     * Calculate label offset for multiple connections
     */
    private calculateLabelOffset(currentLink: any): number {
        if (!this.d3Elements) return 0;

        // Get all links
        const allLinks = this.d3Elements.container.selectAll('.link').data();

        // Find connections that share the same source/target nodes and connection points
        const samePointConnections = allLinks.filter((link: any) => {
            if (link.id === currentLink.id) return false;

            const hasSameNodes =
                (link.source === currentLink.source && link.target === currentLink.target) ||
                ((typeof link.source === 'object' ? link.source.id : link.source) ===
                    (typeof currentLink.source === 'object' ? currentLink.source.id : currentLink.source) &&
                    (typeof link.target === 'object' ? link.target.id : link.target) ===
                        (typeof currentLink.target === 'object' ? currentLink.target.id : currentLink.target));

            if (!hasSameNodes) return false;

            // Check if they use the same connection points
            const linkSourcePoint = link.sourcePoint || { position: 'right' };
            const linkTargetPoint = link.targetPoint || { position: 'left' };
            const currentSourcePoint = currentLink.sourcePoint || { position: 'right' };
            const currentTargetPoint = currentLink.targetPoint || { position: 'left' };

            return (
                linkSourcePoint.position === currentSourcePoint.position &&
                linkTargetPoint.position === currentTargetPoint.position
            );
        });

        if (samePointConnections.length === 0) return 0;

        // Create an ordered list including the current link
        const allSamePointConnections = [...samePointConnections, currentLink];

        // Sort by link ID to ensure consistent ordering
        allSamePointConnections.sort((a, b) => a.id.localeCompare(b.id));

        // Find the index of the current link
        const currentIndex = allSamePointConnections.findIndex((link) => link.id === currentLink.id);

        // Calculate label offset: stack labels vertically below each other
        // First connection gets no offset (index 0), subsequent ones get stacked below
        const labelSpacing = 24; // pixels between stacked labels (increased from 18)
        return currentIndex * labelSpacing;
    }

    /**
     * Get D3 elements
     */
    getD3Elements(): D3Elements | null {
        return this.d3Elements;
    }

    /**
     * Get zoom transform observable
     */
    getZoomTransform(): Observable<any> {
        return this.zoomTransform$.asObservable();
    }

    /**
     * Cleanup resources
     */
    destroy(): void {
        // Reset resize state
        this.isResizing = false;
        this.activeResizeHandle = null;
        this.resizeStartDimensions = null;
        this.resizeStartPosition = null;

        // Reset connection drawing state
        this.isDrawingConnection = false;
        this.connectionSource = null;
        this.connectionTarget = null;

        // Clean up keyboard event listeners
        if (this.isBrowser()) {
            d3.select(document).on('keydown.selection', null);
        }

        // Clean up D3 elements and classes
        if (this.d3Elements) {
            this.d3Elements.svg.classed('resize-active', false);
            this.d3Elements.container.selectAll('.node').classed('resizing', false);

            // Clean up connection drawing events
            this.cleanupGlobalConnectionEvents();
        }

        this.d3Elements = null;
        this.touchPoints = [];
        this.lastTouchDistance = null;
        this.lastTouchCenter = null;
    }

    /**
     * Clear all selections
     */
    private clearSelection(): void {
        this.selectedNodeIds.clear();

        // Update visual state
        if (this.d3Elements) {
            this.d3Elements.container
                .selectAll('.node')
                .classed('selected', false)
                .select('.resize-handles')
                .style('display', 'none');
        }
    }

    /**
     * Clear all edge selections
     */
    private clearEdgeSelection(): void {
        this.selectedEdgeIds.clear();
        this.hideAllEdgeControls();
        this.hideAllConnectionPoints();
        this.updateEdgeSelectionVisual();
    }

    /**
     * Update selection rectangle visual
     */
    private updateSelectionRect(): void {
        if (!this.selectionRect || !this.d3Elements?.selectionRectElement) return;

        const minSize = 1;
        const width = Math.max(this.selectionRect.width, minSize);
        const height = Math.max(this.selectionRect.height, minSize);

        this.d3Elements.selectionRectElement
            .style('display', null)
            .attr('x', this.selectionRect.x)
            .attr('y', this.selectionRect.y)
            .attr('width', width)
            .attr('height', height);
    }

    /**
     * Update selected nodes based on selection rectangle
     */
    private updateSelectedNodes(): void {
        if (!this.selectionRect || !this.d3Elements) return;

        const { x, y, width, height } = this.selectionRect;

        // Only clear selection if not holding shift AND selection has actual size
        if (!this.isShiftPressed && (width > 5 || height > 5)) {
            this.selectedNodeIds.clear();
        }

        let nodesFound = 0;
        this.d3Elements.container.selectAll('.nodes-group .node').each((d: any) => {
            const node = d as ExtendedNode;
            const nodeWidth = node.width || ControlStructureUtils.DEFAULT_NODE_WIDTH;
            const nodeHeight = node.height || ControlStructureUtils.DEFAULT_NODE_HEIGHT;
            const nodeX = typeof node.x === 'number' ? node.x : 0;
            const nodeY = typeof node.y === 'number' ? node.y : 0;

            const nodeLeft = nodeX - nodeWidth / 2;
            const nodeRight = nodeX + nodeWidth / 2;
            const nodeTop = nodeY - nodeHeight / 2;
            const nodeBottom = nodeY + nodeHeight / 2;

            // Check if selection rectangle overlaps with node
            const intersects = !(nodeRight < x || nodeLeft > x + width || nodeBottom < y || nodeTop > y + height);

            if (intersects) {
                this.selectedNodeIds.add(node.id);
                nodesFound++;
            }
        });

        // Update class for tracking but no visual feedback
        this.d3Elements.container
            .selectAll('.nodes-group .node')
            .classed('selected', (d: any) => this.selectedNodeIds.has(d.id));
    }

    /**
     * Show resize handles for selected nodes - DISABLED (no visual feedback)
     */
    private showResizeHandlesForSelected(): void {
        // Visual selection feedback disabled - do nothing
        return;
    }

    /**
     * Get selected node IDs
     */
    getSelectedNodeIds(): Set<string> {
        return new Set(this.selectedNodeIds);
    }

    /**
     * Set selected node IDs
     */
    setSelectedNodeIds(nodeIds: Set<string>): void {
        this.selectedNodeIds = new Set(nodeIds);
        if (this.d3Elements) {
            this.d3Elements.container
                .selectAll('.nodes-group .node')
                .classed('selected', (d: any) => this.selectedNodeIds.has(d.id));
            this.showResizeHandlesForSelected();
        }
    }

    /**
     * Select all nodes
     */
    selectAllNodes(): void {
        if (!this.d3Elements) return;

        this.selectedNodeIds.clear();
        const nodes = this.d3Elements.simulation.nodes();
        nodes.forEach((node: any) => {
            this.selectedNodeIds.add(node.id);
        });

        this.d3Elements.container
            .selectAll('.nodes-group .node')
            .classed('selected', true)
            .select('.resize-handles')
            .style('display', null);

        if (this.onSelectionChangeCallback) {
            this.onSelectionChangeCallback(new Set(this.selectedNodeIds));
        }
    }

    /**
     * Start interactive connection drawing
     */
    private startConnectionDrawing(event: any, connectionPoint: ConnectionPoint): void {
        if (this.isDrawingConnection) return;

        const nodeElement = d3.select(event.target.closest('.node'));
        const nodeData = nodeElement.datum() as ExtendedNode;

        this.isDrawingConnection = true;
        this.connectionSource = {
            node: nodeData,
            point: connectionPoint,
        };

        // Show all connection points
        this.showAllConnectionPoints();

        // Setup global mouse events
        this.setupGlobalConnectionEvents();

        // Start the drag line
        this.updateDragLine(event);
    }

    /**
     * Setup global mouse events for connection drawing
     */
    private setupGlobalConnectionEvents(): void {
        if (!this.d3Elements) return;

        const svg = this.d3Elements.svg;

        // Mouse move handler
        const mouseMoveHandler = (event: any) => {
            if (this.isDrawingConnection) {
                this.updateDragLine(event);
                this.checkConnectionTarget(event);
            }
        };

        // Mouse up handler
        const mouseUpHandler = (event: any) => {
            if (this.isDrawingConnection) {
                // Only do a final connection target check if we don't already have a valid target
                // This prevents clearing a valid target due to slight mouse movement during release
                if (!this.connectionTarget) {
                    this.checkConnectionTarget(event);
                }

                this.finishConnectionDrawing(event);
            }
        };

        // Attach global events
        svg.on('mousemove.connection', mouseMoveHandler);
        svg.on('mouseup.connection', mouseUpHandler);

        // Also listen on document for cases where mouse leaves SVG
        d3.select(document).on('mouseup.connection', mouseUpHandler);
    }

    /**
     * Update drag line during connection drawing
     */
    private updateDragLine(event: any): void {
        if (!this.d3Elements || !this.connectionSource) return;

        const sourcePoint = this.getActualConnectionPoint(
            this.connectionSource.node,
            this.connectionSource.point,
            this.connectionSource.node.width || ControlStructureUtils.DEFAULT_NODE_WIDTH,
            this.connectionSource.node.height || ControlStructureUtils.DEFAULT_NODE_HEIGHT,
        );

        // Get mouse position in container coordinates
        const [mouseX, mouseY] = d3.pointer(event, this.d3Elements.container.node());

        // Create orthogonal path
        const path = this.createOrthogonalPath(
            sourcePoint,
            { x: mouseX, y: mouseY },
            this.connectionSource.point.position,
        );

        this.d3Elements.dragLine.style('opacity', 1).attr('d', path);
    }

    /**
     * Create orthogonal (right-angled) path
     */
    private createOrthogonalPath(
        start: Point,
        end: Point,
        startDirection: 'top' | 'right' | 'bottom' | 'left',
    ): string {
        // For real-time drawing, create a simple L-shaped path
        const points: { x: number; y: number }[] = [];

        points.push(start);

        // Create simple L-path based on start direction
        if (startDirection === 'top' || startDirection === 'bottom') {
            // Vertical first
            const clearance = 30;
            const verticalY = startDirection === 'top' ? start.y - clearance : start.y + clearance;
            points.push({ x: start.x, y: verticalY });
            points.push({ x: end.x, y: verticalY });
        } else {
            // Horizontal first
            const clearance = 30;
            const horizontalX = startDirection === 'left' ? start.x - clearance : start.x + clearance;
            points.push({ x: horizontalX, y: start.y });
            points.push({ x: horizontalX, y: end.y });
        }

        points.push(end);

        // Create simple path
        let path = `M${points[0].x},${points[0].y}`;
        for (let i = 1; i < points.length; i++) {
            path += `L${points[i].x},${points[i].y}`;
        }
        return path;
    }

    /**
     * Check for valid connection target under mouse
     */
    private checkConnectionTarget(event: any): void {
        if (!this.connectionSource) return;

        // Get element under mouse using both clientX/Y and pointer coordinates
        let targetElement: Element | null = null;

        if (event.clientX && event.clientY) {
            // Use global coordinates for better accuracy
            const elements = document.elementsFromPoint(event.clientX, event.clientY);
            targetElement =
                elements.find(
                    (el) =>
                        el.classList.contains('connection-point') ||
                        el.classList.contains('connection-handle') ||
                        el.classList.contains('connection-hit-area'),
                ) || null;
        }

        // Fallback to D3 pointer coordinates if global coordinates don't work
        if (!targetElement && this.d3Elements) {
            const [mouseX, mouseY] = d3.pointer(event, this.d3Elements.container.node());
            // Find connection points near the mouse position
            this.d3Elements.container.selectAll('.connection-point').each((d: any, i: number, nodes: any[]) => {
                const pointElement = d3.select(nodes[i]);
                const transform = pointElement.attr('transform');
                const nodeElement = pointElement.node()?.closest('.node');

                if (nodeElement) {
                    const nodeData = d3.select(nodeElement).datum() as ExtendedNode;
                    const nodeX = nodeData.x || 0;
                    const nodeY = nodeData.y || 0;

                    // Parse transform to get relative position
                    const match = transform?.match(/translate\(([^,]+),([^)]+)\)/);
                    if (match) {
                        const relX = parseFloat(match[1]);
                        const relY = parseFloat(match[2]);
                        const absoluteX = nodeX + relX;
                        const absoluteY = nodeY + relY;

                        // Check if mouse is within connection point radius
                        const distance = Math.sqrt(Math.pow(mouseX - absoluteX, 2) + Math.pow(mouseY - absoluteY, 2));
                        if (distance <= 25) {
                            // Increased hit area radius from 16 to 25 for more forgiving hit detection
                            targetElement = nodes[i];
                        }
                    }
                }
            });
        }

        // Clear previous target highlighting
        this.clearConnectionTargetHighlight();

        if (targetElement) {
            const targetNodeElement = targetElement.closest('.node');
            if (targetNodeElement) {
                const targetNode = d3.select(targetNodeElement as Element).datum() as ExtendedNode;

                // Check if it's a valid target
                if (this.isValidConnectionTarget(targetNode)) {
                    const targetPoint = d3.select(targetElement as Element).datum() as ConnectionPoint;

                    this.connectionTarget = {
                        node: targetNode,
                        point: targetPoint,
                    };

                    // Highlight the target
                    this.highlightConnectionTarget(targetElement as Element);

                    // Snap the drag line to the target
                    this.snapDragLineToTarget();
                } else {
                    // Invalid target - don't highlight, but don't show error on hover
                    this.connectionTarget = null;
                }
            }
        } else {
            this.connectionTarget = null;
        }
    }

    /**
     * Check if a node is a valid connection target
     */
    private isValidConnectionTarget(targetNode: ExtendedNode): boolean {
        if (!this.connectionSource) return false;

        const sourceNode = this.connectionSource.node;

        // Can't connect to self
        if (targetNode.id === sourceNode.id) return false;

        // Can't connect to group nodes
        if (targetNode.name && targetNode.name.toLowerCase().includes('group')) return false;

        // Apply semantic connection validation rules
        return this.isSemanticConnectionValid(sourceNode, targetNode);
    }

    /**
     * Validate if a connection between two nodes is semantically correct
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
     *
     * Invalid connections:
     * - Actuator → Controller
     * - Sensor → Actuator
     * - Process → Controller (should go through a sensor)
     * - Controller → Sensor
     * - Process Model → Actuator
     */
    private isSemanticConnectionValid(sourceNode: ExtendedNode, targetNode: ExtendedNode): boolean {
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

        // Define valid connection rules
        const validConnections: { [key: string]: string[] } = {
            controller: ['actuator', 'process', 'controller'], // Controller → Actuator, Process, Controller
            actuator: ['process'], // Actuator → Controlled Process
            process: ['sensor'], // Controlled Process → Sensor
            sensor: ['controller'], // Sensor → Controller
        };

        // Check standard connection rules
        const allowedTargets = validConnections[sourceType];

        if (!allowedTargets) {
            return false;
        }

        // Explicitly check invalid connections
        if (sourceType === 'actuator' && targetType === 'controller') {
            return false;
        }
        if (sourceType === 'sensor' && targetType === 'actuator') {
            return false;
        }
        if (sourceType === 'process' && targetType === 'controller') {
            return false;
        }
        if (sourceType === 'controller' && targetType === 'sensor') {
            return false;
        }

        return allowedTargets.includes(targetType);
    }

    /**
     * Highlight connection target
     */
    private highlightConnectionTarget(element: Element): void {
        d3.select(element)
            .select('.connection-handle')
            .style('fill', '#4caf50')
            .style('stroke', '#fff')
            .style('stroke-width', 4)
            .style('opacity', 1)
            .style('transform', 'scale(1.2)');
    }

    /**
     * Clear connection target highlight
     */
    private clearConnectionTargetHighlight(): void {
        if (!this.d3Elements) return;

        this.d3Elements.container
            .selectAll('.connection-handle')
            .style('fill', '#2196f3')
            .style('stroke', '#fff')
            .style('stroke-width', 3)
            .style('transform', 'scale(1)');
    }

    /**
     * Snap drag line to connection target
     */
    private snapDragLineToTarget(): void {
        if (!this.d3Elements || !this.connectionSource || !this.connectionTarget) return;

        const sourcePoint = this.getActualConnectionPoint(
            this.connectionSource.node,
            this.connectionSource.point,
            this.connectionSource.node.width || ControlStructureUtils.DEFAULT_NODE_WIDTH,
            this.connectionSource.node.height || ControlStructureUtils.DEFAULT_NODE_HEIGHT,
        );

        const targetPoint = this.getActualConnectionPoint(
            this.connectionTarget.node,
            this.connectionTarget.point,
            this.connectionTarget.node.width || ControlStructureUtils.DEFAULT_NODE_WIDTH,
            this.connectionTarget.node.height || ControlStructureUtils.DEFAULT_NODE_HEIGHT,
        );

        const path = this.createOrthogonalPath(sourcePoint, targetPoint, this.connectionSource.point.position);
        this.d3Elements.dragLine.attr('d', path);
    }

    /**
     * Show all connection points during drawing
     */
    private showAllConnectionPoints(): void {
        if (!this.d3Elements) return;

        this.d3Elements.container
            .selectAll('.connection-handle')
            .style('opacity', '0.8', 'important')
            .style('pointer-events', 'all');
    }

    /**
     * Hide all connection points
     */
    private hideAllConnectionPoints(): void {
        if (!this.d3Elements) return;

        // Only hide if not in active interaction states
        if (!this.isDrawingConnection && !this.isDraggingEdgeEnd && this.selectedEdgeIds.size === 0) {
            this.d3Elements.container.selectAll('.connection-handle').style('opacity', 0);
        }
    }

    /**
     * Finish connection drawing
     */
    private finishConnectionDrawing(event: any): void {
        if (!this.isDrawingConnection || !this.connectionSource) return;

        // Clean up global events
        this.cleanupGlobalConnectionEvents();

        // Hide drag line
        if (this.d3Elements) {
            this.d3Elements.dragLine.style('opacity', 0);
        }

        // Create connection if we have a valid target
        if (this.connectionTarget && this.onConnectionStartCallback) {
            this.onConnectionStartCallback(
                this.connectionSource.node,
                this.connectionTarget.node,
                this.connectionSource.point,
                this.connectionTarget.point,
            );
        } else {
            if (this.connectionSource && this.onErrorCallback) {
                // No valid target found - show error message
                this.onErrorCallback('Invalid Connection');
            }
        }

        // Reset state
        this.isDrawingConnection = false;
        this.connectionSource = null;
        this.connectionTarget = null;

        // Hide connection points and clear highlights
        this.hideAllConnectionPoints();
        this.clearConnectionTargetHighlight();
    }

    /**
     * Clean up global connection events
     */
    private cleanupGlobalConnectionEvents(): void {
        if (!this.d3Elements) return;

        this.d3Elements.svg.on('mousemove.connection', null);
        this.d3Elements.svg.on('mouseup.connection', null);
        d3.select(document).on('mouseup.connection', null);
    }

    /**
     * Setup collapse/expand icon for controller nodes
     */
    private setupCollapseIcon(
        shape: any,
        node: ExtendedNode,
        width: number,
        height: number,
        isExpanded: boolean,
    ): void {
        // Position in bottom-left corner
        const offsetFromLeft = 15;
        const offsetFromBottom = 15;
        const iconX = -width / 2 + offsetFromLeft;
        const iconY = height / 2 - offsetFromBottom;

        const collapseIconGroup = shape
            .append('g')
            .attr('class', 'collapse-icon-group')
            .attr('transform', `translate(${iconX}, ${iconY})`)
            .style('cursor', 'pointer');

        // Create background circle
        collapseIconGroup
            .append('circle')
            .attr('r', 8)
            .attr('fill', '#ffffff')
            .attr('stroke', '#666666')
            .attr('stroke-width', 1);

        // Create expand/collapse icon
        if (isExpanded) {
            // Show collapse icon (minus sign)
            collapseIconGroup
                .append('path')
                .attr('d', 'M-4,0 L4,0')
                .attr('stroke', '#666666')
                .attr('stroke-width', 2)
                .attr('stroke-linecap', 'round');
        } else {
            // Show expand icon (plus sign)
            collapseIconGroup
                .append('path')
                .attr('d', 'M-4,0 L4,0 M0,-4 L0,4')
                .attr('stroke', '#666666')
                .attr('stroke-width', 2)
                .attr('stroke-linecap', 'round');
        }

        collapseIconGroup.append('title').text(isExpanded ? 'Collapse' : 'Expand');

        // Add click handler for collapse/expand
        collapseIconGroup.on('click', (event: MouseEvent) => {
            event.stopPropagation();
            if (this.onToggleNodeCollapseCallback) {
                this.onToggleNodeCollapseCallback(node.id);
            }
        });
    }

    /**
     * Update collapse icon position to maintain bottom-left corner location
     */
    private updateCollapseIconPosition(nodeElement: any, width: number, height: number): void {
        // Position in bottom-left corner
        const offsetFromLeft = 15;
        const offsetFromBottom = 15;
        const iconX = -width / 2 + offsetFromLeft;
        const iconY = height / 2 - offsetFromBottom;

        const collapseIconGroup = nodeElement.select('.collapse-icon-group');
        if (!collapseIconGroup.empty()) {
            collapseIconGroup.attr('transform', `translate(${iconX}, ${iconY})`);
        }
    }

    /**
     * Handle edge click for selection
     */
    private handleEdgeClick(event: MouseEvent, edge: Link): void {
        const isShiftKey = event.shiftKey;
        const edgeId = edge.id;

        // If shift key is not pressed, clear the current selections
        if (!isShiftKey) {
            // Clear node selection
            this.clearSelection();

            // Clear edge selection
            this.selectedEdgeIds.clear();
            this.hideAllEdgeControls();

            // Notify about node selection change
            if (this.onSelectionChangeCallback) {
                this.onSelectionChangeCallback(new Set());
            }
        }

        // Toggle selection state for this edge
        const isSelected = this.selectedEdgeIds.has(edgeId);
        if (isSelected) {
            this.selectedEdgeIds.delete(edgeId);
            this.hideEdgeControls(edgeId);
        } else {
            this.selectedEdgeIds.add(edgeId);
            this.showEdgeControls(edgeId);
        }

        // Show connection points when edges are selected for easier re-attachment
        if (this.selectedEdgeIds.size > 0) {
            this.showAllConnectionPoints();
        } else {
            this.hideAllConnectionPoints();
        }

        // Update visual selection state
        this.updateEdgeSelectionVisual();

        if (this.onEdgeSelectionChangeCallback) {
            this.onEdgeSelectionChangeCallback(new Set(this.selectedEdgeIds));
        }
    }

    /**
     * Setup edge end drag behavior
     */
    private setupEdgeEndDrag(endType: 'source' | 'target'): any {
        return d3
            .drag<SVGCircleElement, Link>()
            .on('start', (event: any, d: Link) => {
                event.sourceEvent.stopPropagation();
                this.isDraggingEdgeEnd = true;
                this.draggingEdgeEnd = { edgeId: d.id, end: endType };

                // Store initial mouse position in container coordinates
                const [startX, startY] = d3.pointer(event.sourceEvent, this.d3Elements!.container.node());
                event.sourceEvent.target._initialMousePos = { x: startX, y: startY };

                // Add CSS class to keep connection points visible during edge dragging
                if (this.d3Elements) {
                    this.d3Elements.svg.classed('edge-dragging', true);
                }

                // Show all connection points for potential targets
                this.showAllConnectionPoints();

                // Force all connection points to be visible with !important - override any CSS
                if (this.d3Elements) {
                    this.d3Elements.container
                        .selectAll('.connection-handle')
                        .style('opacity', '0.8', 'important')
                        .style('display', 'block', 'important')
                        .style('visibility', 'visible', 'important');
                }
            })
            .on('drag', (event: any) => {
                // Get current mouse position in container coordinates
                const [currentX, currentY] = d3.pointer(event.sourceEvent, this.d3Elements!.container.node());

                // Update control point position during drag - keep it following the mouse
                d3.select(event.sourceEvent.target).attr('cx', currentX).attr('cy', currentY);

                // Aggressively ensure connection points stay visible during drag
                if (this.d3Elements) {
                    // Force all connection handles to be visible with maximum priority
                    this.d3Elements.container
                        .selectAll('.connection-point .connection-handle')
                        .style('opacity', '0.8', 'important')
                        .style('display', 'block', 'important')
                        .style('visibility', 'visible', 'important');
                }

                // Highlight potential connection targets
                this.highlightNearbyConnectionPoints(currentX, currentY);
            })
            .on('end', (event: any, d: Link) => {
                this.isDraggingEdgeEnd = false;

                // Remove CSS class for edge dragging
                if (this.d3Elements) {
                    this.d3Elements.svg.classed('edge-dragging', false);
                }

                // Get final mouse position in container coordinates
                const [finalX, finalY] = d3.pointer(event.sourceEvent, this.d3Elements!.container.node());

                // Find the nearest connection point
                const nearestTarget = this.findNearestConnectionPoint(finalX, finalY);

                if (nearestTarget && this.isValidEdgeRetarget(d, nearestTarget, endType)) {
                    // Update the edge target/source
                    if (endType === 'target' && this.onEdgeTargetChangeCallback) {
                        this.onEdgeTargetChangeCallback(d.id, nearestTarget.nodeId, nearestTarget.point);
                    } else if (endType === 'source' && this.onEdgeSourceChangeCallback) {
                        this.onEdgeSourceChangeCallback(d.id, nearestTarget.nodeId, nearestTarget.point);
                    }
                } else {
                    // Snap back to original position
                    this.updateEdgeControlPositions(d.id);
                }

                // Clean up temporary properties
                delete event.sourceEvent.target._initialMousePos;

                // Hide connection points and clear highlights
                // Only hide connection points if no edges are selected
                if (this.selectedEdgeIds.size === 0) {
                    this.hideAllConnectionPoints();
                }
                this.clearConnectionTargetHighlight();
                this.draggingEdgeEnd = null;
            });
    }

    /**
     * Show edge controls for selected edge
     */
    private showEdgeControls(edgeId: string): void {
        if (!this.d3Elements) return;

        const edgeElement = this.d3Elements.container.select(`.link[id="${edgeId}"]`);
        if (!edgeElement.empty()) {
            edgeElement.select('.edge-control-points').style('display', null);
            this.updateEdgeControlPositions(edgeId);
        }
    }

    /**
     * Hide edge controls for specific edge
     */
    private hideEdgeControls(edgeId: string): void {
        if (!this.d3Elements) return;

        const edgeElement = this.d3Elements.container.select(`.link[id="${edgeId}"]`);
        if (!edgeElement.empty()) {
            edgeElement.select('.edge-control-points').style('display', 'none');
        }
    }

    /**
     * Hide all edge controls
     */
    private hideAllEdgeControls(): void {
        if (!this.d3Elements) return;

        this.d3Elements.container.selectAll('.edge-control-points').style('display', 'none');
    }

    /**
     * Update edge control positions
     */
    private updateEdgeControlPositions(edgeId: string): void {
        if (!this.d3Elements) return;

        const edgeElement = this.d3Elements.container.select(`.link[id="${edgeId}"]`);
        if (edgeElement.empty()) return;

        const pathElement = edgeElement.select('.link-path').node() as SVGPathElement;

        if (pathElement) {
            const pathLength = pathElement.getTotalLength();

            // Position source control at path start
            const sourcePoint = pathElement.getPointAtLength(0);
            edgeElement.select('.edge-source-control').attr('cx', sourcePoint.x).attr('cy', sourcePoint.y);

            // Position target control at path end
            const targetPoint = pathElement.getPointAtLength(pathLength);
            edgeElement.select('.edge-target-control').attr('cx', targetPoint.x).attr('cy', targetPoint.y);

            // Update bend points
            this.updateBendPointControls(edgeId, pathElement);
        }
    }

    /**
     * Update bend point controls
     */
    private updateBendPointControls(edgeId: string, pathElement: SVGPathElement): void {
        if (!this.d3Elements) return;

        const edgeElement = this.d3Elements.container.select(`.link[id="${edgeId}"]`);
        const bendPointsGroup = edgeElement.select('.bend-points-group');

        // Clear existing bend points
        bendPointsGroup.selectAll('.bend-point-control').remove();

        // Get path data and create bend points at corners
        const pathData = pathElement.getAttribute('d');
        if (pathData) {
            const bendPoints = this.extractBendPointsFromPath(pathData);

            bendPoints.forEach((point, index) => {
                bendPointsGroup
                    .append('circle')
                    .attr('class', 'bend-point-control')
                    .attr('cx', point.x)
                    .attr('cy', point.y)
                    .attr('r', 6)
                    .attr('fill', '#2196f3')
                    .attr('stroke', '#fff')
                    .attr('stroke-width', 3)
                    .style('cursor', 'move')
                    .datum({ edgeId, pointIndex: index })
                    .call(this.setupBendPointDrag());
            });
        }
    }

    /**
     * Extract bend points from SVG path
     */
    private extractBendPointsFromPath(pathData: string): { x: number; y: number }[] {
        const bendPoints: { x: number; y: number }[] = [];

        // Parse path data to find L commands (bend points)
        const commands = pathData.match(/[ML][^ML]*/g);
        if (commands && commands.length > 2) {
            // Skip first M and last L commands, focus on middle L commands
            for (let i = 1; i < commands.length - 1; i++) {
                const command = commands[i];
                const coords = command.substring(1).split(',');
                if (coords.length >= 2) {
                    bendPoints.push({
                        x: parseFloat(coords[0]),
                        y: parseFloat(coords[1]),
                    });
                }
            }
        }

        return bendPoints;
    }

    /**
     * Setup bend point drag behavior
     */
    private setupBendPointDrag(): any {
        return d3
            .drag<SVGCircleElement, { edgeId: string; pointIndex: number }>()
            .on('start', (event: any, d: { edgeId: string; pointIndex: number }) => {
                event.sourceEvent.stopPropagation();
                this.isDraggingBendPoint = true;
                this.draggingBendPoint = d;

                // Store initial mouse position in container coordinates
                const [startX, startY] = d3.pointer(event.sourceEvent, this.d3Elements!.container.node());
                event.sourceEvent.target._initialMousePos = { x: startX, y: startY };
            })
            .on('drag', (event: any, d: { edgeId: string; pointIndex: number }) => {
                // Get current mouse position in container coordinates
                const [currentX, currentY] = d3.pointer(event.sourceEvent, this.d3Elements!.container.node());

                // Update bend point position - keep it following the mouse
                d3.select(event.sourceEvent.target).attr('cx', currentX).attr('cy', currentY);

                // Update the edge path with new bend point position
                this.updateEdgePathWithBendPoint(d.edgeId, d.pointIndex, currentX, currentY);
            })
            .on('end', (event: any, d: { edgeId: string; pointIndex: number }) => {
                this.isDraggingBendPoint = false;

                // Clean up temporary properties
                delete event.sourceEvent.target._initialMousePos;

                // Finalize the edge route change
                if (this.onEdgeRouteChangeCallback) {
                    const newRoute = this.getEdgeRoute(d.edgeId);
                    this.onEdgeRouteChangeCallback(d.edgeId, newRoute);
                }

                this.draggingBendPoint = null;
            });
    }

    /**
     * Update edge path with modified bend point
     */
    private updateEdgePathWithBendPoint(edgeId: string, pointIndex: number, newX: number, newY: number): void {
        if (!this.d3Elements) return;

        const edgeElement = this.d3Elements.container.select(`.link[id="${edgeId}"]`);
        const pathElement = edgeElement.select('.link-path');

        if (!pathElement.empty()) {
            const currentPath = pathElement.attr('d');
            const newPath = this.modifyPathAtPoint(currentPath, pointIndex, newX, newY);
            pathElement.attr('d', newPath);
        }
    }

    /**
     * Modify SVG path at specific point
     */
    private modifyPathAtPoint(pathData: string, pointIndex: number, newX: number, newY: number): string {
        const commands = pathData.match(/[ML][^ML]*/g);
        if (!commands || pointIndex >= commands.length - 1) return pathData;

        // Update the target command (pointIndex + 1 to account for initial M command)
        const commandIndex = pointIndex + 1;
        if (commandIndex < commands.length) {
            commands[commandIndex] = `L${newX},${newY}`;
        }

        return commands.join('');
    }

    /**
     * Get current edge route as array of points
     */
    private getEdgeRoute(edgeId: string): { x: number; y: number }[] {
        if (!this.d3Elements) return [];

        const edgeElement = this.d3Elements.container.select(`.link[id="${edgeId}"]`);
        const pathElement = edgeElement.select('.link-path');

        if (pathElement.empty()) return [];

        const pathData = pathElement.attr('d');
        return this.parsePathToPoints(pathData);
    }

    /**
     * Parse SVG path to array of points
     */
    private parsePathToPoints(pathData: string): { x: number; y: number }[] {
        const points: { x: number; y: number }[] = [];
        const commands = pathData.match(/[ML][^ML]*/g);

        if (commands) {
            commands.forEach((command) => {
                const coords = command.substring(1).split(',');
                if (coords.length >= 2) {
                    points.push({
                        x: parseFloat(coords[0]),
                        y: parseFloat(coords[1]),
                    });
                }
            });
        }

        return points;
    }

    /**
     * Update edge selection visual state
     */
    private updateEdgeSelectionVisual(): void {
        if (!this.d3Elements) return;

        this.d3Elements.container
            .selectAll('.link')
            .classed('selected', (d: any) => this.selectedEdgeIds.has(d.id))
            .select('.link-path')
            .style('stroke-width', (d: any) => (this.selectedEdgeIds.has(d.id) ? '3px' : '2px'))
            .style('stroke', (d: any) => (this.selectedEdgeIds.has(d.id) ? '#2196f3' : '#000000'));
    }

    /**
     * Find nearest connection point to given coordinates
     */
    private findNearestConnectionPoint(x: number, y: number): { nodeId: string; point: ConnectionPoint } | null {
        if (!this.d3Elements) return null;

        let nearestPoint: { nodeId: string; point: ConnectionPoint } | null = null;
        let minDistance = Infinity;
        const snapDistance = 30; // Maximum distance to snap to a connection point

        this.d3Elements.container.selectAll('.connection-point').each((d: any, i: number, nodes: any[]) => {
            const pointElement = d3.select(nodes[i]);
            const transform = pointElement.attr('transform');
            const nodeElement = pointElement.node()?.closest('.node');

            if (nodeElement) {
                const nodeData = d3.select(nodeElement).datum() as ExtendedNode;
                const nodeX = nodeData.x || 0;
                const nodeY = nodeData.y || 0;

                // Parse transform to get relative position
                const match = transform?.match(/translate\(([^,]+),([^)]+)\)/);
                if (match) {
                    const relX = parseFloat(match[1]);
                    const relY = parseFloat(match[2]);
                    const absoluteX = nodeX + relX;
                    const absoluteY = nodeY + relY;

                    const distance = Math.sqrt(Math.pow(x - absoluteX, 2) + Math.pow(y - absoluteY, 2));
                    if (distance < minDistance && distance <= snapDistance) {
                        minDistance = distance;
                        nearestPoint = {
                            nodeId: nodeData.id,
                            point: d as ConnectionPoint,
                        };
                    }
                }
            }
        });

        return nearestPoint;
    }

    /**
     * Highlight nearby connection points during edge dragging
     */
    private highlightNearbyConnectionPoints(x: number, y: number): void {
        if (!this.d3Elements) return;

        const snapDistance = 30;

        this.d3Elements.container.selectAll('.connection-point').each((d: any, i: number, nodes: any[]) => {
            const pointElement = d3.select(nodes[i]);
            const transform = pointElement.attr('transform');
            const nodeElement = pointElement.node()?.closest('.node');

            if (nodeElement) {
                const nodeData = d3.select(nodeElement).datum() as ExtendedNode;
                const nodeX = nodeData.x || 0;
                const nodeY = nodeData.y || 0;

                // Parse transform to get relative position
                const match = transform?.match(/translate\(([^,]+),([^)]+)\)/);
                if (match) {
                    const relX = parseFloat(match[1]);
                    const relY = parseFloat(match[2]);
                    const absoluteX = nodeX + relX;
                    const absoluteY = nodeY + relY;

                    const distance = Math.sqrt(Math.pow(x - absoluteX, 2) + Math.pow(y - absoluteY, 2));
                    const handle = pointElement.select('.connection-handle');

                    if (distance <= snapDistance) {
                        // Highlight nearby connection points
                        handle
                            .style('fill', '#4caf50')
                            .style('opacity', '1', 'important')
                            .style('transform', 'scale(1.2)');
                    } else {
                        // Keep connection points visible but not highlighted
                        // During edge dragging, all connection points should remain visible
                        handle
                            .style('fill', '#2196f3')
                            .style('opacity', this.isDraggingEdgeEnd ? '0.8' : '0.7', 'important')
                            .style('transform', 'scale(1)');
                    }
                }
            }
        });
    }

    /**
     * Check if edge retarget is valid
     */
    private isValidEdgeRetarget(
        edge: Link,
        newTarget: { nodeId: string; point: ConnectionPoint },
        endType: 'source' | 'target',
    ): boolean {
        if (!this.d3Elements) return false;

        // Get current edge nodes
        const sourceNodeId = typeof edge.source === 'string' ? edge.source : edge.source.id;
        const targetNodeId = typeof edge.target === 'string' ? edge.target : edge.target.id;

        // Get the nodes from simulation
        const sourceNode = this.d3Elements.simulation.nodes().find((n: any) => n.id === sourceNodeId);
        const targetNode = this.d3Elements.simulation.nodes().find((n: any) => n.id === targetNodeId);
        const newTargetNode = this.d3Elements.simulation.nodes().find((n: any) => n.id === newTarget.nodeId);

        if (!sourceNode || !targetNode || !newTargetNode) return false;

        // Can't connect to self
        if (endType === 'target' && sourceNodeId === newTarget.nodeId) return false;
        if (endType === 'source' && targetNodeId === newTarget.nodeId) return false;

        // Check semantic validity
        if (endType === 'target') {
            return this.isSemanticConnectionValid(sourceNode, newTargetNode);
        } else {
            return this.isSemanticConnectionValid(newTargetNode, targetNode);
        }
    }

    /**
     * Add bend point at a specific position on an edge
     */
    private addBendPointAtPosition(edgeId: string, event: any): void {
        if (!this.d3Elements) return;

        const edgeElement = this.d3Elements.container.select(`.link[id="${edgeId}"]`);
        if (edgeElement.empty()) return;

        const pathElement = edgeElement.select('.link-path').node() as SVGPathElement;
        if (!pathElement) return;

        // Get the click position in SVG coordinates
        const [svgX, svgY] = d3.pointer(event, this.d3Elements.container.node());

        // Find the closest point on the path
        const pathLength = pathElement.getTotalLength();
        let closestPoint: { x: number; y: number } | null = null;
        let closestDistance = Infinity;
        let closestT = 0;

        // Sample points along the path to find the closest one
        for (let t = 0; t <= pathLength; t += 5) {
            const point = pathElement.getPointAtLength(t);
            const distance = Math.sqrt(Math.pow(point.x - svgX, 2) + Math.pow(point.y - svgY, 2));

            if (distance < closestDistance) {
                closestDistance = distance;
                closestPoint = point;
                closestT = t;
            }
        }

        if (closestPoint && closestDistance < 20) {
            // Only add if click is close enough to path
            // Insert the new bend point into the path
            const currentPath = pathElement.getAttribute('d');
            if (currentPath) {
                const newPath = this.insertBendPointIntoPath(currentPath, closestPoint, closestT / pathLength);
                pathElement.setAttribute('d', newPath);

                // Update bend point controls if this edge is selected
                if (this.selectedEdgeIds.has(edgeId)) {
                    this.updateBendPointControls(edgeId, pathElement);
                }

                // Trigger callback if available
                if (this.onEdgeRouteChangeCallback) {
                    const newRoute = this.parsePathToPoints(newPath);
                    this.onEdgeRouteChangeCallback(edgeId, newRoute);
                }
            }
        }
    }

    /**
     * Insert a bend point into an existing path
     */
    private insertBendPointIntoPath(pathData: string, newPoint: { x: number; y: number }, t: number): string {
        const commands = pathData.match(/[ML][^ML]*/g);
        if (!commands) return pathData;

        // Find the segment where the new point should be inserted
        const segmentIndex = Math.floor(t * (commands.length - 1));
        const insertIndex = Math.min(segmentIndex + 1, commands.length - 1);

        // Insert the new point
        const newCommand = `L${newPoint.x},${newPoint.y}`;
        commands.splice(insertIndex, 0, newCommand);

        return commands.join('');
    }

    /**
     * Get selected edge IDs
     */
    getSelectedEdgeIds(): Set<string> {
        return new Set(this.selectedEdgeIds);
    }

    /**
     * Set selected edge IDs
     */
    setSelectedEdgeIds(edgeIds: Set<string>): void {
        this.selectedEdgeIds = new Set(edgeIds);
        this.updateEdgeSelectionVisual();

        // Show/hide edge controls based on selection
        this.hideAllEdgeControls();
        edgeIds.forEach((edgeId) => {
            this.showEdgeControls(edgeId);
        });

        // Manage connection point visibility based on edge selection
        if (edgeIds.size > 0) {
            this.showAllConnectionPoints();
        } else {
            this.hideAllConnectionPoints();
        }
    }
}
