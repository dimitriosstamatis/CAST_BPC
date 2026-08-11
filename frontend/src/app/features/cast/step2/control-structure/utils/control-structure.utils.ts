import * as d3 from 'd3';
import { NodeStyle, Point, Rectangle, TouchPoint, ExtendedNode, ResizeHandle } from '../types/control-structure.types';

export class ControlStructureUtils {
    static readonly DEFAULT_NODE_WIDTH = 120;
    static readonly DEFAULT_NODE_HEIGHT = 50;
    static readonly RESIZE_HANDLE_RADIUS = 4;

    /**
     * Measure text dimensions for layout calculations
     */
    static measureTextDimensions(
        text: string,
        fontSize: number = 14,
        fontFamily: string = 'Arial',
        svg?: any
    ): { width: number, height: number } {
        if (!svg) {
            return { width: this.DEFAULT_NODE_WIDTH - 40, height: this.DEFAULT_NODE_HEIGHT - 20 };
        }

        // Create temporary text element for measurement
        const temp = svg.append('text')
            .attr('font-size', `${fontSize}px`)
            .attr('font-family', fontFamily)
            .style('visibility', 'hidden')
            .text(text);

        // Get bounding box
        const bbox = (temp.node() as SVGTextElement).getBBox();

        // Clean up
        temp.remove();

        return {
            width: Math.max(bbox.width, 10),  // Ensure minimum width
            height: Math.max(bbox.height, 10) // Ensure minimum height
        };
    }

    /**
     * Get default style for node type
     */
    static getDefaultStyleForType(type: string): NodeStyle {
        switch (type) {
            case 'controller':
                return {
                    fillColor: '#E8F6F3',
                    borderColor: '#1ABC9C',
                    borderWidth: 2,
                    borderRadius: 0,
                    borderStyle: 'solid',
                    textColor: '#333333',
                    fontSize: 14,
                    fontWeight: 'bold',
                    fontStyle: 'normal'
                };
            case 'process':
                return {
                    fillColor: '#F9EBEA',
                    borderColor: '#E74C3C',
                    borderWidth: 2,
                    borderRadius: 0,
                    borderStyle: 'solid',
                    textColor: '#333333',
                    fontSize: 14,
                    fontWeight: 'bold',
                    fontStyle: 'normal'
                };
            case 'sensor':
                return {
                    fillColor: '#EBF5FB',
                    borderColor: '#3498DB',
                    borderWidth: 2,
                    borderRadius: 0,
                    borderStyle: 'solid',
                    textColor: '#333333',
                    fontSize: 14,
                    fontWeight: 'bold',
                    fontStyle: 'normal'
                };
            case 'actuator':
                return {
                    fillColor: '#FEF9E7',
                    borderColor: '#F1C40F',
                    borderWidth: 2,
                    borderRadius: 0,
                    borderStyle: 'solid',
                    textColor: '#333333',
                    fontSize: 14,
                    fontWeight: 'bold',
                    fontStyle: 'normal'
                };
            case 'group':
                return {
                    fillColor: 'rgba(240, 240, 240, 0.3)', // Very light transparent grey
                    borderColor: '#cccccc',
                    borderWidth: 1,
                    borderRadius: 8,
                    borderStyle: 'dashed',
                    textColor: '#888888',
                    fontSize: 12,
                    fontWeight: 'normal',
                    fontStyle: 'normal'
                };
            default:
                return {
                    fillColor: '#FFFFFF',
                    borderColor: '#000000',
                    borderWidth: 2,
                    borderRadius: 0,
                    borderStyle: 'solid',
                    textColor: '#000000',
                    fontSize: 14,
                    fontWeight: 'normal',
                    fontStyle: 'normal'
                };
        }
    }

    /**
     * Calculate distance between touch points
     */
    static getTouchDistance(touches: Touch[]): number {
        if (touches.length < 2) return 0;
        const dx = touches[1].clientX - touches[0].clientX;
        const dy = touches[1].clientY - touches[0].clientY;
        return Math.sqrt(dx * dx + dy * dy);
    }

    /**
     * Calculate center point between touches
     */
    static getTouchCenter(touches: Touch[]): TouchPoint {
        if (touches.length < 2) return { x: 0, y: 0 };
        return {
            x: (touches[0].clientX + touches[1].clientX) / 2,
            y: (touches[0].clientY + touches[1].clientY) / 2
        };
    }

    /**
     * Check if two line segments intersect
     */
    static linesIntersect(
        p1: Point, p2: Point,
        p3: Point, p4: Point
    ): boolean {
        const denominator = (p1.x - p2.x) * (p3.y - p4.y) - (p1.y - p2.y) * (p3.x - p4.x);

        if (Math.abs(denominator) < 1e-10) {
            return false; // Lines are parallel
        }

        const t = ((p1.x - p3.x) * (p3.y - p4.y) - (p1.y - p3.y) * (p3.x - p4.x)) / denominator;
        const u = -((p1.x - p2.x) * (p1.y - p3.y) - (p1.y - p2.y) * (p1.x - p3.x)) / denominator;

        return t >= 0 && t <= 1 && u >= 0 && u <= 1;
    }

    /**
     * Check if a line segment intersects with a rectangle
     */
    static lineIntersectsRect(
        p1: Point,
        p2: Point,
        rect: Rectangle
    ): boolean {
        // If either point is inside the rectangle, there's an intersection
        if ((p1.x >= rect.left && p1.x <= rect.right && p1.y >= rect.top && p1.y <= rect.bottom) ||
            (p2.x >= rect.left && p2.x <= rect.right && p2.y >= rect.top && p2.y <= rect.bottom)) {
            return true;
        }

        // Check if the line crosses any of the rectangle's edges
        const edges = [
            { start: { x: rect.left, y: rect.top }, end: { x: rect.right, y: rect.top } },      // top
            { start: { x: rect.right, y: rect.top }, end: { x: rect.right, y: rect.bottom } },  // right
            { start: { x: rect.right, y: rect.bottom }, end: { x: rect.left, y: rect.bottom } }, // bottom
            { start: { x: rect.left, y: rect.bottom }, end: { x: rect.left, y: rect.top } }      // left
        ];

        for (const edge of edges) {
            if (this.linesIntersect(p1, p2, edge.start, edge.end)) {
                return true;
            }
        }

        return false;
    }

    /**
     * Validate if a node has valid coordinates
     */
    static isValidNode(node: ExtendedNode): node is ExtendedNode & { x: number; y: number } {
        return typeof node.x === 'number' && typeof node.y === 'number';
    }

    /**
     * Calculate node dimensions based on content
     */
    static calculateNodeDimensions(
        node: ExtendedNode,
        svg?: any,
        defaultWidth: number = this.DEFAULT_NODE_WIDTH,
        defaultHeight: number = this.DEFAULT_NODE_HEIGHT
    ): { width: number; height: number } {
        // Adjust default dimensions based on node type
        if (node.type === 'process') {
            defaultWidth = 450; // Process nodes are 3x wider than default
        } else if (node.type === 'controller') {
            defaultWidth = 400; // Controller nodes - reasonable width for internal boxes
        }

        // Calculate optimal dimensions based on text size
        const textDimensions = this.measureTextDimensions(node.name, 14, 'Arial', svg);
        const paddingX = 40; // Horizontal padding 
        const paddingY = 30; // Vertical padding

        // For controller nodes, increase size to accommodate the internal boxes
        let extraHeight = 0;
        let extraWidth = 0;

        // If it's a controller node, add the internal boxes
        if (node.type === 'controller') {
            extraHeight = 80;
            extraWidth = 100; // Increased from 60 to ensure proper width for two internal boxes

            // Increase height based on process variables if needed
            const numProcessVars = node.processVariables?.length || 0;
            const controlAlgorithmLines = node.controlAlgorithm ? node.controlAlgorithm.split('\n').length : 0;

            // Calculate the maximum width needed for the algorithm text
            let maxAlgorithmTextWidth = 0;
            if (node.controlAlgorithm) {
                const lines = node.controlAlgorithm.split('\n');
                lines.forEach(line => {
                    const lineWidth = this.measureTextDimensions(line, 11, 'Consolas, Monaco, "Courier New", monospace', svg).width;
                    maxAlgorithmTextWidth = Math.max(maxAlgorithmTextWidth, lineWidth);
                });
                // Add padding for the algorithm text
                maxAlgorithmTextWidth += 30;
            }

            // Calculate extra width needed for the algorithm text
            if (maxAlgorithmTextWidth > 0) {
                extraWidth = Math.max(extraWidth, maxAlgorithmTextWidth * 2 - defaultWidth);
            }

            // Calculate extra height based on max of process vars or algorithm lines
            const contentLines = Math.max(numProcessVars, controlAlgorithmLines);
            if (contentLines > 0) {
                extraHeight = Math.max(extraHeight, contentLines * 20 + 60);
            }
        }

        // Use user-defined dimensions if available, otherwise calculate from text
        const width = node.width || Math.max(defaultWidth + extraWidth, textDimensions.width + paddingX);
        const height = node.height || Math.max(defaultHeight, textDimensions.height + paddingY) + extraHeight;

        return { width, height };
    }

    /**
     * Get SVG point from screen coordinates
     */
    static getSVGPoint(screenX: number, screenY: number, svg: any): Point {
        const transform = d3.zoomTransform(svg.node());
        return {
            x: (screenX - transform.x) / transform.k,
            y: (screenY - transform.y) / transform.k
        };
    }

    /**
     * Get local point coordinates
     */
    static getLocalPoint(x: number, y: number, svg: any): Point {
        const transform = d3.zoomTransform(svg.node());
        return {
            x: (x - transform.x) / transform.k,
            y: (y - transform.y) / transform.k
        };
    }

    /**
     * Create resize handles data
     */
    static createResizeHandles(): ResizeHandle[] {
        return [
            { position: 'nw', cursor: 'nw-resize' },
            { position: 'n', cursor: 'n-resize' },
            { position: 'ne', cursor: 'ne-resize' },
            { position: 'e', cursor: 'e-resize' },
            { position: 'se', cursor: 'se-resize' },
            { position: 's', cursor: 's-resize' },
            { position: 'sw', cursor: 'sw-resize' },
            { position: 'w', cursor: 'w-resize' }
        ] as ResizeHandle[];
    }

    /**
     * Create connection points for a node
     */
    static createConnectionPoints() {
        return [
            { x: 0, y: -30, position: 'top' },
            { x: 60, y: 0, position: 'right' },
            { x: 0, y: 30, position: 'bottom' },
            { x: -60, y: 0, position: 'left' }
        ];
    }
} 