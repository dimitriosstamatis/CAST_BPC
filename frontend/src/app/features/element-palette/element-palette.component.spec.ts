import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ElementPaletteComponent } from './element-palette.component';

describe('ElementPaletteComponent', () => {
    let component: ElementPaletteComponent;
    let fixture: ComponentFixture<ElementPaletteComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [ElementPaletteComponent]
        }).compileComponents();

        fixture = TestBed.createComponent(ElementPaletteComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    describe('Initialization', () => {
        it('should initialize with default categories', () => {
            expect(component.categories).toBeDefined();
            expect(component.categories.length).toBe(4);

            const categoryNames = component.categories.map(cat => cat.name);
            expect(categoryNames).toContain('Control Components');
            expect(categoryNames).toContain('Connection Types');
            expect(categoryNames).toContain('Annotations');
            expect(categoryNames).toContain('Export / Reports');
        });

        it('should initialize with expanded categories', () => {
            component.categories.forEach(category => {
                expect(category.expanded).toBe(true);
            });
        });

        it('should initialize with empty search query', () => {
            expect(component.searchQuery).toBe('');
            expect(component.searchResults).toEqual([]);
        });

        it('should initialize with no selected item', () => {
            expect(component.selectedItem).toBeNull();
        });
    });

    describe('Category Management', () => {
        it('should toggle category expansion', () => {
            const category = component.categories[0];
            const initialExpanded = category.expanded;

            component.toggleCategory(category);

            expect(category.expanded).toBe(!initialExpanded);
        });

        it('should toggle category expansion multiple times', () => {
            const category = component.categories[0];
            const initialExpanded = category.expanded;

            component.toggleCategory(category);
            component.toggleCategory(category);

            expect(category.expanded).toBe(initialExpanded);
        });
    });

    describe('Control Components Category', () => {
        let controlCategory: any;

        beforeEach(() => {
            controlCategory = component.categories.find(cat => cat.name === 'Control Components');
        });

        it('should have control components category', () => {
            expect(controlCategory).toBeDefined();
            expect(controlCategory.items.length).toBe(4);
        });

        it('should have controller component', () => {
            const controller = controlCategory.items.find((item: any) => item.id === 'controller');
            expect(controller).toBeDefined();
            expect(controller.label).toBe('Controller');
            expect(controller.icon).toBe('controller');
        });

        it('should have process component', () => {
            const process = controlCategory.items.find((item: any) => item.id === 'process');
            expect(process).toBeDefined();
            expect(process.label).toBe('Controlled Process');
            expect(process.icon).toBe('process');
        });

        it('should have actuator component', () => {
            const actuator = controlCategory.items.find((item: any) => item.id === 'actuator');
            expect(actuator).toBeDefined();
            expect(actuator.label).toBe('Actuator');
            expect(actuator.icon).toBe('actuator');
        });

        it('should have sensor component', () => {
            const sensor = controlCategory.items.find((item: any) => item.id === 'sensor');
            expect(sensor).toBeDefined();
            expect(sensor.label).toBe('Sensor');
            expect(sensor.icon).toBe('sensor');
        });
    });

    describe('Connection Types Category', () => {
        let connectionCategory: any;

        beforeEach(() => {
            connectionCategory = component.categories.find(cat => cat.name === 'Connection Types');
        });

        it('should have connection types category', () => {
            expect(connectionCategory).toBeDefined();
            expect(connectionCategory.items.length).toBe(2);
            expect(connectionCategory.isDraggable).toBe(false);
        });

        it('should have control connection type', () => {
            const controlConnection = connectionCategory.items.find((item: any) => item.id === 'control-connection');
            expect(controlConnection).toBeDefined();
            expect(controlConnection.label).toBe('Control Action');
            expect(controlConnection.lineStyle).toBe('solid');
            expect(controlConnection.description).toContain('control commands');
        });

        it('should have feedback connection type', () => {
            const feedbackConnection = connectionCategory.items.find((item: any) => item.id === 'feedback-connection');
            expect(feedbackConnection).toBeDefined();
            expect(feedbackConnection.label).toBe('Feedback');
            expect(feedbackConnection.lineStyle).toBe('dashed');
            expect(feedbackConnection.description).toContain('information flowing back');
        });
    });

    describe('Annotations Category', () => {
        let annotationsCategory: any;

        beforeEach(() => {
            annotationsCategory = component.categories.find(cat => cat.name === 'Annotations');
        });

        it('should have annotations category', () => {
            expect(annotationsCategory).toBeDefined();
            expect(annotationsCategory.items.length).toBe(2);
        });

        it('should have text annotation', () => {
            const textAnnotation = annotationsCategory.items.find((item: any) => item.id === 'text');
            expect(textAnnotation).toBeDefined();
            expect(textAnnotation.label).toBe('Text Annotation');
            expect(textAnnotation.icon).toBe('text');
        });

        it('should have group annotation', () => {
            const groupAnnotation = annotationsCategory.items.find((item: any) => item.id === 'group');
            expect(groupAnnotation).toBeDefined();
            expect(groupAnnotation.label).toBe('Group');
            expect(groupAnnotation.icon).toBe('group');
        });
    });

    describe('Export/Reports Category', () => {
        let exportCategory: any;

        beforeEach(() => {
            exportCategory = component.categories.find(cat => cat.name === 'Export / Reports');
        });

        it('should have export category', () => {
            expect(exportCategory).toBeDefined();
            expect(exportCategory.items.length).toBe(1);
        });

        it('should have export diagram item', () => {
            const exportDiagram = exportCategory.items.find((item: any) => item.id === 'export-diagram');
            expect(exportDiagram).toBeDefined();
            expect(exportDiagram.label).toBe('Export Diagram');
            expect(exportDiagram.icon).toBe('export');
        });
    });

    describe('Drag and Drop', () => {
        it('should set drag data on drag start', () => {
            const mockEvent = {
                dataTransfer: {
                    setData: jasmine.createSpy('setData'),
                    effectAllowed: ''
                }
            } as any;

            component.onDragStart(mockEvent, 'controller');

            expect(mockEvent.dataTransfer.setData).toHaveBeenCalledWith('componentType', 'controller');
            expect(mockEvent.dataTransfer.effectAllowed).toBe('copy');
        });

        it('should handle drag start without dataTransfer', () => {
            const mockEvent = {
                dataTransfer: null
            } as any;

            expect(() => component.onDragStart(mockEvent, 'controller')).not.toThrow();
        });
    });

    describe('Search Functionality', () => {
        beforeEach(() => {
            component.searchResults = [];
        });

        it('should clear search results when query is empty', () => {
            component.searchQuery = '';
            component.search();

            expect(component.searchResults).toEqual([]);
        });

        it('should clear search results when query is whitespace', () => {
            component.searchQuery = '   ';
            component.search();

            expect(component.searchResults).toEqual([]);
        });

        it('should find controller in search', () => {
            component.searchQuery = 'controller';
            component.search();

            expect(component.searchResults.length).toBeGreaterThan(0);
            const foundController = component.searchResults.find((item: any) => item.id === 'controller');
            expect(foundController).toBeDefined();
        });

        it('should find items with partial match', () => {
            component.searchQuery = 'control';
            component.search();

            expect(component.searchResults.length).toBeGreaterThan(0);
            const results = component.searchResults.filter((item: any) =>
                item.label.toLowerCase().includes('control')
            );
            expect(results.length).toBeGreaterThan(0);
        });

        it('should be case insensitive', () => {
            component.searchQuery = 'CONTROLLER';
            component.search();

            expect(component.searchResults.length).toBeGreaterThan(0);
            const foundController = component.searchResults.find((item: any) => item.id === 'controller');
            expect(foundController).toBeDefined();
        });

        it('should find multiple matching items', () => {
            component.searchQuery = 'control';
            component.search();

            expect(component.searchResults.length).toBeGreaterThan(0);
            // Should find at least the controller and control action items
            const controlResults = component.searchResults.filter((item: any) =>
                item.label.toLowerCase().includes('control')
            );
            expect(controlResults.length).toBeGreaterThan(0);
        });

        it('should return empty results for non-matching query', () => {
            component.searchQuery = 'nonexistent';
            component.search();

            expect(component.searchResults).toEqual([]);
        });
    });

    describe('Connection Color Management', () => {
        it('should return black for control connection', () => {
            const color = component.getConnectionColor('control-connection');
            expect(color).toBe('#000000');
        });

        it('should return black for feedback connection', () => {
            const color = component.getConnectionColor('feedback-connection');
            expect(color).toBe('#000000');
        });

        it('should return default black for unknown connection', () => {
            const color = component.getConnectionColor('unknown-connection');
            expect(color).toBe('#000000');
        });
    });

    describe('Type Guards', () => {
        let componentItem: any;
        let connectionItem: any;

        beforeEach(() => {
            componentItem = { id: 'test', label: 'Test', icon: 'test-icon' };
            connectionItem = { id: 'test', label: 'Test', lineStyle: 'solid', description: 'Test description' };
        });

        it('should identify connection items correctly', () => {
            expect(component.isConnectionItem(connectionItem)).toBe(true);
            expect(component.isConnectionItem(componentItem)).toBe(false);
        });

        it('should identify component items correctly', () => {
            expect(component.isComponentItem(componentItem)).toBe(true);
            expect(component.isComponentItem(connectionItem)).toBe(false);
        });
    });

    describe('Category Item Getters', () => {
        let connectionCategory: any;
        let componentCategory: any;

        beforeEach(() => {
            connectionCategory = component.categories.find(cat => cat.name === 'Connection Types');
            componentCategory = component.categories.find(cat => cat.name === 'Control Components');
        });

        it('should get connection items from category', () => {
            const connectionItems = component.getConnectionItems(connectionCategory);
            expect(connectionItems.length).toBe(2);
            expect(connectionItems[0].lineStyle).toBeDefined();
            expect(connectionItems[0].description).toBeDefined();
        });

        it('should get component items from category', () => {
            const componentItems = component.getComponentItems(componentCategory);
            expect(componentItems.length).toBe(4);
            expect(componentItems[0].icon).toBeDefined();
        });
    });

    describe('Item Click Handling', () => {
        it('should emit exportDiagram event when export-diagram is clicked', () => {
            spyOn(component.exportDiagram, 'emit');

            component.onItemClick('export-diagram');

            expect(component.exportDiagram.emit).toHaveBeenCalled();
        });

        it('should not emit events for other items', () => {
            spyOn(component.exportDiagram, 'emit');

            component.onItemClick('controller');

            expect(component.exportDiagram.emit).not.toHaveBeenCalled();
        });
    });

    describe('Event Emitters', () => {
        it('should have addComponent event emitter', () => {
            expect(component.addComponent).toBeDefined();
        });

        it('should have exportDiagram event emitter', () => {
            expect(component.exportDiagram).toBeDefined();
        });
    });
}); 