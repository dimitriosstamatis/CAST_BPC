import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { ExtendedNode, SelectionRect, Point } from '../types/control-structure.types';
import { ControlStructureUtils } from '../utils/control-structure.utils';
import * as d3 from 'd3';

@Injectable({
    providedIn: 'root'
})
export class SelectionManagementService {
    private selectedNodeIds$ = new BehaviorSubject<Set<string>>(new Set());
    private isSelecting$ = new BehaviorSubject<boolean>(false);
    private selectionRect$ = new BehaviorSubject<SelectionRect | null>(null);
    private selectionStart: Point | null = null;

    constructor() { }

    /**
     * Get selected node IDs as observable
     */
    getSelectedNodeIds(): Observable<Set<string>> {
        return this.selectedNodeIds$.asObservable();
    }

    /**
     * Get current selection as array
     */
    getSelectedNodesArray(simulationNodes: any[]): ExtendedNode[] {
        const selectedIds = this.selectedNodeIds$.value;
        if (selectedIds.size === 0) return [];

        return simulationNodes.filter((node: any) => selectedIds.has(node.id));
    }

    /**
     * Get selection state
     */
    getIsSelecting(): Observable<boolean> {
        return this.isSelecting$.asObservable();
    }

    /**
     * Get selection rectangle
     */
    getSelectionRect(): Observable<SelectionRect | null> {
        return this.selectionRect$.asObservable();
    }

    /**
     * Start selection process
     */
    startSelection(startPoint: Point, clearPrevious: boolean = true): void {
        if (clearPrevious) {
            this.clearSelection();
        }

        this.isSelecting$.next(true);
        this.selectionStart = startPoint;
        this.selectionRect$.next({
            x: startPoint.x,
            y: startPoint.y,
            width: 0,
            height: 0
        });
    }

    /**
     * Update selection rectangle during drag
     */
    updateSelection(currentPoint: Point): void {
        if (!this.selectionStart || !this.isSelecting$.value) return;

        const sx = this.selectionStart.x;
        const sy = this.selectionStart.y;

        const selectionRect: SelectionRect = {
            x: Math.min(sx, currentPoint.x),
            y: Math.min(sy, currentPoint.y),
            width: Math.abs(currentPoint.x - sx),
            height: Math.abs(currentPoint.y - sy)
        };

        this.selectionRect$.next(selectionRect);
    }

    /**
     * Finish selection and determine selected nodes
     */
    finishSelection(simulationNodes: any[]): void {
        if (!this.isSelecting$.value) return;

        const rect = this.selectionRect$.value;
        if (rect) {
            this.updateSelectedNodes(simulationNodes, rect);
        }

        this.isSelecting$.next(false);
        this.selectionStart = null;
        this.selectionRect$.next(null);
    }

    /**
     * Cancel selection
     */
    cancelSelection(): void {
        this.isSelecting$.next(false);
        this.selectionStart = null;
        this.selectionRect$.next(null);
    }

    /**
     * Clear all selections
     */
    clearSelection(): void {
        this.selectedNodeIds$.next(new Set());
    }

    /**
     * Select all nodes
     */
    selectAllNodes(simulationNodes: any[]): void {
        const allIds = new Set(simulationNodes.map((node: any) => node.id));
        this.selectedNodeIds$.next(allIds);
    }

    /**
     * Toggle node selection
     */
    toggleNodeSelection(nodeId: string, isShiftKey: boolean = false): void {
        const currentSelection = new Set(this.selectedNodeIds$.value);

        if (!isShiftKey) {
            currentSelection.clear();
        }

        if (currentSelection.has(nodeId)) {
            currentSelection.delete(nodeId);
        } else {
            currentSelection.add(nodeId);
        }

        this.selectedNodeIds$.next(currentSelection);
    }

    /**
     * Select single node
     */
    selectNode(nodeId: string): void {
        this.selectedNodeIds$.next(new Set([nodeId]));
    }

    /**
     * Add node to selection
     */
    addNodeToSelection(nodeId: string): void {
        const currentSelection = new Set(this.selectedNodeIds$.value);
        currentSelection.add(nodeId);
        this.selectedNodeIds$.next(currentSelection);
    }

    /**
     * Remove node from selection
     */
    removeNodeFromSelection(nodeId: string): void {
        const currentSelection = new Set(this.selectedNodeIds$.value);
        currentSelection.delete(nodeId);
        this.selectedNodeIds$.next(currentSelection);
    }

    /**
     * Check if node is selected
     */
    isNodeSelected(nodeId: string): boolean {
        return this.selectedNodeIds$.value.has(nodeId);
    }

    /**
     * Get number of selected nodes
     */
    getSelectionCount(): number {
        return this.selectedNodeIds$.value.size;
    }

    /**
     * Set selected node IDs (for syncing with D3 service)
     */
    setSelectedNodeIds(nodeIds: Set<string>): void {
        this.selectedNodeIds$.next(new Set(nodeIds));
    }

    /**
     * Update selected nodes based on selection rectangle
     */
    private updateSelectedNodes(simulationNodes: any[], rect: SelectionRect): void {
        const { x, y, width, height } = rect;
        const currentSelection = new Set(this.selectedNodeIds$.value);

        simulationNodes.forEach((node: any) => {
            const nodeWidth = node.width || ControlStructureUtils.DEFAULT_NODE_WIDTH;
            const nodeHeight = node.height || ControlStructureUtils.DEFAULT_NODE_HEIGHT;
            const nodeX = typeof node.x === 'number' ? node.x : 0;
            const nodeY = typeof node.y === 'number' ? node.y : 0;

            // Check if node intersects with selection rectangle
            const nodeLeft = nodeX - nodeWidth / 2;
            const nodeRight = nodeX + nodeWidth / 2;
            const nodeTop = nodeY - nodeHeight / 2;
            const nodeBottom = nodeY + nodeHeight / 2;

            const intersects = !(
                nodeRight < x ||
                nodeLeft > x + width ||
                nodeBottom < y ||
                nodeTop > y + height
            );

            if (intersects) {
                currentSelection.add(node.id);
            }
        });

        this.selectedNodeIds$.next(currentSelection);
    }

    /**
     * Update visual selection state for DOM elements
     */
    updateVisualSelection(container: any): void {
        const selectedIds = this.selectedNodeIds$.value;

        container.selectAll('.node')
            .classed('selected', (d: any) => selectedIds.has(d.id))
            .select('.resize-handles')
            .style('display', (d: any) => selectedIds.has(d.id) ? null : 'none');
    }

    /**
     * Show/hide resize handles for selected nodes
     */
    updateResizeHandles(container: any, show: boolean = true): void {
        const selectedIds = this.selectedNodeIds$.value;

        container.selectAll('.node')
            .filter((d: any) => selectedIds.has(d.id))
            .select('.resize-handles')
            .style('display', show ? null : 'none');
    }

    /**
     * Create selection rectangle element
     */
    createSelectionRectElement(container: any): any {
        return container.append('rect')
            .attr('class', 'selection-rect')
            .attr('fill', 'rgba(82, 130, 255, 0.1)')
            .attr('stroke', 'rgb(82, 130, 255)')
            .attr('stroke-dasharray', '3,3')
            .attr('stroke-width', 1)
            .style('display', 'none')
            .style('pointer-events', 'none');
    }

    /**
     * Update selection rectangle visual element
     */
    updateSelectionRectElement(selectionRectElement: any): void {
        const rect = this.selectionRect$.value;
        if (!rect || !selectionRectElement) return;

        const minSize = 1;
        const width = Math.max(rect.width, minSize);
        const height = Math.max(rect.height, minSize);

        selectionRectElement
            .style('display', this.isSelecting$.value ? null : 'none')
            .attr('x', rect.x)
            .attr('y', rect.y)
            .attr('width', width)
            .attr('height', height);
    }

    /**
     * Handle click on node for selection
     */
    handleNodeClick(nodeId: string, event: MouseEvent): void {
        event.stopPropagation();
        this.toggleNodeSelection(nodeId, event.shiftKey);
    }

    /**
     * Handle background click to clear selection
     */
    handleBackgroundClick(event: MouseEvent): void {
        if (!event.shiftKey) {
            this.clearSelection();
        }
    }
} 