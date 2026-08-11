import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StylePaletteComponent } from './style-palette.component';
import { ExtendedNode, NodeStyle } from '../cast/step2/control-structure/store/control-structure.state';

describe('StylePaletteComponent', () => {
    let component: StylePaletteComponent;
    let fixture: ComponentFixture<StylePaletteComponent>;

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

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [StylePaletteComponent]
        }).compileComponents();

        fixture = TestBed.createComponent(StylePaletteComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    describe('Initialization', () => {
        it('should initialize with default color palettes', () => {
            expect(component.fillColors).toBeDefined();
            expect(component.fillColors.length).toBeGreaterThan(0);
            expect(component.borderColors).toBeDefined();
            expect(component.borderColors.length).toBeGreaterThan(0);
            expect(component.textColors).toBeDefined();
            expect(component.textColors.length).toBeGreaterThan(0);
        });

        it('should initialize with font size options', () => {
            expect(component.fontSizes).toBeDefined();
            expect(component.fontSizes).toEqual([10, 11, 12, 14, 16, 18, 20, 24]);
        });

        it('should initialize with border width options', () => {
            expect(component.borderWidths).toBeDefined();
            expect(component.borderWidths).toEqual([1, 2, 3, 4, 5]);
        });

        it('should initialize with border radius options', () => {
            expect(component.borderRadii).toBeDefined();
            expect(component.borderRadii).toEqual([0, 2, 4, 6, 8, 10]);
        });

        it('should initialize with border style options', () => {
            expect(component.borderStyles).toBeDefined();
            expect(component.borderStyles).toEqual(['solid', 'dashed', 'dotted']);
        });

        it('should initialize with default current style', () => {
            expect(component.currentStyle).toBeDefined();
            expect(component.currentStyle.fillColor).toBe('#FFFFFF');
            expect(component.currentStyle.borderColor).toBe('#000000');
            expect(component.currentStyle.borderWidth).toBe(2);
            expect(component.currentStyle.fontSize).toBe(14);
        });

        it('should initialize with empty mixed values', () => {
            expect(component.mixedValues).toBeDefined();
            expect(Object.keys(component.mixedValues)).toEqual([]);
        });
    });

    describe('Color Palettes', () => {
        it('should have fill colors including white and basic colors', () => {
            expect(component.fillColors).toContain('#FFFFFF');
            expect(component.fillColors).toContain('#F8F9FA');
            expect(component.fillColors.length).toBe(16);
        });

        it('should have border colors including black and accent colors', () => {
            expect(component.borderColors).toContain('#000000');
            expect(component.borderColors).toContain('#1ABC9C');
            expect(component.borderColors).toContain('#E74C3C');
            expect(component.borderColors.length).toBe(16);
        });

        it('should have text colors including black and accent colors', () => {
            expect(component.textColors).toContain('#000000');
            expect(component.textColors).toContain('#212529');
            expect(component.textColors.length).toBe(16);
        });
    });

    describe('Node Selection Handling', () => {
        it('should update current style when single node is selected', () => {
            component.selectedNodes = [mockNode];
            component.updateCurrentStyle();

            expect(component.currentStyle.fillColor).toBe('#E8F6F3');
            expect(component.currentStyle.borderColor).toBe('#1ABC9C');
            expect(component.currentStyle.fontWeight).toBe('bold');
        });

        it('should handle empty selection', () => {
            component.selectedNodes = [];
            component.updateCurrentStyle();

            // Should not throw error and maintain current style
            expect(component).toBeTruthy();
        });

        it('should detect mixed values in multiple node selection', () => {
            const node2: ExtendedNode = {
                ...mockNode,
                id: 'test-node-2',
                style: {
                    ...mockNode.style!,
                    fillColor: '#F9EBEA', // Different fill color
                    borderWidth: 3        // Different border width
                }
            };

            component.selectedNodes = [mockNode, node2];
            component.updateCurrentStyle();

            expect(component.mixedValues.fillColor).toBe(true);
            expect(component.mixedValues.borderWidth).toBe(true);
            expect(component.mixedValues.borderColor).toBeFalsy(); // Same in both nodes
        });

        it('should handle nodes without style property', () => {
            const nodeWithoutStyle: ExtendedNode = {
                ...mockNode,
                id: 'test-node-no-style',
                style: undefined
            };

            component.selectedNodes = [nodeWithoutStyle];
            component.updateCurrentStyle();

            // Should use default style for controller type
            expect(component.currentStyle.fillColor).toBe('#E8F6F3');
            expect(component.currentStyle.borderColor).toBe('#1ABC9C');
        });
    });

    describe('Default Styles by Type', () => {
        it('should return correct default style for controller', () => {
            const style = component.getDefaultStyleForType('controller');

            expect(style.fillColor).toBe('#E8F6F3');
            expect(style.borderColor).toBe('#1ABC9C');
            expect(style.fontWeight).toBe('bold');
        });

        it('should return correct default style for process', () => {
            const style = component.getDefaultStyleForType('process');

            expect(style.fillColor).toBe('#F9EBEA');
            expect(style.borderColor).toBe('#E74C3C');
            expect(style.fontWeight).toBe('bold');
        });

        it('should return correct default style for sensor', () => {
            const style = component.getDefaultStyleForType('sensor');

            expect(style.fillColor).toBe('#EBF5FB');
            expect(style.borderColor).toBe('#3498DB');
            expect(style.fontWeight).toBe('bold');
        });

        it('should return correct default style for actuator', () => {
            const style = component.getDefaultStyleForType('actuator');

            expect(style.fillColor).toBe('#FEF9E7');
            expect(style.borderColor).toBe('#F1C40F');
            expect(style.fontWeight).toBe('bold');
        });

        it('should return current style for unknown type', () => {
            const originalCurrentStyle = { ...component.currentStyle };
            const style = component.getDefaultStyleForType('unknown');

            expect(style).toEqual(originalCurrentStyle);
        });
    });

    describe('Style Application', () => {
        beforeEach(() => {
            component.selectedNodes = [mockNode];
            spyOn(component.styleChange, 'emit');
        });

        it('should apply fill color style', () => {
            component.applyStyle('fillColor', '#FF0000');

            expect(component.currentStyle.fillColor).toBe('#FF0000');
            expect(component.styleChange.emit).toHaveBeenCalledWith({
                nodeIds: ['test-node-1'],
                style: { fillColor: '#FF0000' }
            });
        });

        it('should apply border color style', () => {
            component.applyStyle('borderColor', '#00FF00');

            expect(component.currentStyle.borderColor).toBe('#00FF00');
            expect(component.styleChange.emit).toHaveBeenCalledWith({
                nodeIds: ['test-node-1'],
                style: { borderColor: '#00FF00' }
            });
        });

        it('should apply border width style', () => {
            component.applyStyle('borderWidth', 5);

            expect(component.currentStyle.borderWidth).toBe(5);
            expect(component.styleChange.emit).toHaveBeenCalledWith({
                nodeIds: ['test-node-1'],
                style: { borderWidth: 5 }
            });
        });

        it('should apply font size style', () => {
            component.applyStyle('fontSize', 18);

            expect(component.currentStyle.fontSize).toBe(18);
            expect(component.styleChange.emit).toHaveBeenCalledWith({
                nodeIds: ['test-node-1'],
                style: { fontSize: 18 }
            });
        });

        it('should clear mixed value flag when applying style', () => {
            component.mixedValues.fillColor = true;

            component.applyStyle('fillColor', '#FF0000');

            expect(component.mixedValues.fillColor).toBe(false);
        });

        it('should not apply style when no nodes selected', () => {
            component.selectedNodes = [];

            component.applyStyle('fillColor', '#FF0000');

            expect(component.styleChange.emit).not.toHaveBeenCalled();
        });
    });

    describe('Font Weight Toggle', () => {
        beforeEach(() => {
            component.selectedNodes = [mockNode];
            spyOn(component, 'applyStyle');
        });

        it('should toggle from bold to normal', () => {
            component.currentStyle.fontWeight = 'bold';

            component.toggleFontWeight();

            expect(component.applyStyle).toHaveBeenCalledWith('fontWeight', 'normal');
        });

        it('should toggle from normal to bold', () => {
            component.currentStyle.fontWeight = 'normal';

            component.toggleFontWeight();

            expect(component.applyStyle).toHaveBeenCalledWith('fontWeight', 'bold');
        });
    });

    describe('Font Style Toggle', () => {
        beforeEach(() => {
            component.selectedNodes = [mockNode];
            spyOn(component, 'applyStyle');
        });

        it('should toggle from italic to normal', () => {
            component.currentStyle.fontStyle = 'italic';

            component.toggleFontStyle();

            expect(component.applyStyle).toHaveBeenCalledWith('fontStyle', 'normal');
        });

        it('should toggle from normal to italic', () => {
            component.currentStyle.fontStyle = 'normal';

            component.toggleFontStyle();

            expect(component.applyStyle).toHaveBeenCalledWith('fontStyle', 'italic');
        });
    });

    describe('ngOnChanges', () => {
        it('should call updateCurrentStyle when selectedNodes changes', () => {
            spyOn(component, 'updateCurrentStyle');

            const changes = {
                selectedNodes: {
                    currentValue: [mockNode],
                    previousValue: [],
                    firstChange: false,
                    isFirstChange: () => false
                }
            };

            component.ngOnChanges(changes);

            expect(component.updateCurrentStyle).toHaveBeenCalled();
        });

        it('should not call updateCurrentStyle when other properties change', () => {
            spyOn(component, 'updateCurrentStyle');

            const changes = {
                otherProperty: {
                    currentValue: 'new',
                    previousValue: 'old',
                    firstChange: false,
                    isFirstChange: () => false
                }
            };

            component.ngOnChanges(changes);

            expect(component.updateCurrentStyle).not.toHaveBeenCalled();
        });
    });

    describe('Multiple Node Selection', () => {
        it('should handle multiple nodes with same styles', () => {
            const node2: ExtendedNode = {
                ...mockNode,
                id: 'test-node-2',
                style: { ...mockNode.style! }
            };

            component.selectedNodes = [mockNode, node2];
            component.updateCurrentStyle();

            expect(Object.keys(component.mixedValues).length).toBe(0);
            expect(component.currentStyle.fillColor).toBe('#E8F6F3');
        });

        it('should emit style changes for multiple nodes', () => {
            const node2: ExtendedNode = { ...mockNode, id: 'test-node-2' };
            component.selectedNodes = [mockNode, node2];
            spyOn(component.styleChange, 'emit');

            component.applyStyle('fillColor', '#FF0000');

            expect(component.styleChange.emit).toHaveBeenCalledWith({
                nodeIds: ['test-node-1', 'test-node-2'],
                style: { fillColor: '#FF0000' }
            });
        });
    });

    describe('Input/Output Properties', () => {
        it('should have selectedNodes input property', () => {
            expect(component.selectedNodes).toBeDefined();
            expect(Array.isArray(component.selectedNodes)).toBe(true);
        });

        it('should have styleChange output event emitter', () => {
            expect(component.styleChange).toBeDefined();
        });
    });
}); 