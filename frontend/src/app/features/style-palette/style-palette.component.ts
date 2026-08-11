import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NodeStyle, ExtendedNode } from '../cast/step2/control-structure/store/control-structure.state';

@Component({
    selector: 'app-style-palette',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './style-palette.component.html',
    styleUrls: ['./style-palette.component.scss']
})
export class StylePaletteComponent {
    @Input() selectedNodes: ExtendedNode[] = [];
    @Output() styleChange = new EventEmitter<{ nodeIds: string[], style: Partial<NodeStyle> }>();

    // Predefined color palettes
    fillColors: string[] = [
        '#FFFFFF', '#F8F9FA', '#E9ECEF', '#DEE2E6',
        '#E8F6F3', '#F9EBEA', '#EBF5FB', '#FEF9E7',
        '#FFCDD2', '#F8BBD0', '#E1BEE7', '#D1C4E9',
        '#C5CAE9', '#BBDEFB', '#B3E5FC', '#B2EBF2'
    ];

    borderColors: string[] = [
        '#000000', '#343A40', '#495057', '#6C757D',
        '#1ABC9C', '#E74C3C', '#3498DB', '#F1C40F',
        '#F44336', '#E91E63', '#9C27B0', '#673AB7',
        '#3F51B5', '#2196F3', '#03A9F4', '#00BCD4'
    ];

    textColors: string[] = [
        '#000000', '#212529', '#343A40', '#495057',
        '#1ABC9C', '#E74C3C', '#3498DB', '#F1C40F',
        '#F44336', '#E91E63', '#9C27B0', '#673AB7',
        '#3F51B5', '#2196F3', '#03A9F4', '#00BCD4'
    ];

    fontSizes: number[] = [10, 11, 12, 14, 16, 18, 20, 24];
    borderWidths: number[] = [1, 2, 3, 4, 5];
    borderRadii: number[] = [0, 2, 4, 6, 8, 10];
    borderStyles: Array<'solid' | 'dashed' | 'dotted'> = ['solid', 'dashed', 'dotted'];

    // Current style values (will be updated when selection changes)
    currentStyle: NodeStyle = {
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

    // Track if we have mixed values in the selection
    mixedValues: Partial<Record<keyof NodeStyle, boolean>> = {};

    ngOnChanges(changes: any): void {
        // Check if selectedNodes has changed
        if (changes.selectedNodes) {
            this.updateCurrentStyle();
        }
    }

    updateCurrentStyle(): void {
        if (!this.selectedNodes || this.selectedNodes.length === 0) {
            return;
        }

        // Reset mixed values
        this.mixedValues = {};

        // Start with the first node's style
        const firstNodeStyle = this.selectedNodes[0].style || this.getDefaultStyleForType(this.selectedNodes[0].type);
        this.currentStyle = { ...firstNodeStyle };

        // Check if we have mixed values across selected nodes
        if (this.selectedNodes.length > 1) {
            for (const node of this.selectedNodes.slice(1)) {
                const nodeStyle = node.style || this.getDefaultStyleForType(node.type);

                // Check each style property
                for (const key of Object.keys(this.currentStyle) as Array<keyof NodeStyle>) {
                    if (this.currentStyle[key] !== nodeStyle[key]) {
                        this.mixedValues[key] = true;
                    }
                }
            }
        }
    }

    getDefaultStyleForType(type: string): NodeStyle {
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
            default:
                return this.currentStyle;
        }
    }

    applyStyle(property: keyof NodeStyle, value: any): void {
        if (!this.selectedNodes || this.selectedNodes.length === 0) {
            return;
        }

        const nodeIds = this.selectedNodes.map(node => node.id);
        const styleUpdate: Partial<NodeStyle> = {
            [property]: value
        };

        // Update the current style
        this.currentStyle = {
            ...this.currentStyle,
            ...styleUpdate
        };

        // Remove mixed value flag for this property
        if (this.mixedValues[property]) {
            this.mixedValues[property] = false;
        }

        // Emit the style change
        this.styleChange.emit({
            nodeIds,
            style: styleUpdate
        });
    }

    toggleFontWeight(): void {
        const newWeight = this.currentStyle.fontWeight === 'bold' ? 'normal' : 'bold';
        this.applyStyle('fontWeight', newWeight);
    }

    toggleFontStyle(): void {
        const newStyle = this.currentStyle.fontStyle === 'italic' ? 'normal' : 'italic';
        this.applyStyle('fontStyle', newStyle);
    }
} 