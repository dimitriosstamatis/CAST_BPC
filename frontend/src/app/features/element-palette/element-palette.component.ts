import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface BaseItem {
  id: string;
  label: string;
}

interface ComponentItem extends BaseItem {
  icon: string;
}

interface ConnectionItem extends BaseItem {
  lineStyle: string;
  description: string;
}

interface Category {
  name: string;
  expanded: boolean;
  isDraggable?: boolean;
  items: ComponentItem[] | ConnectionItem[];
}

@Component({
  selector: 'app-element-palette',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './element-palette.component.html',
  styleUrls: ['./element-palette.component.scss']
})
export class ElementPaletteComponent {
  @Output() addComponent = new EventEmitter<string>();
  @Output() exportDiagram = new EventEmitter<void>();

  selectedItem: string | null = null;

  categories: Category[] = [
    {
      name: 'Control Components',
      expanded: true,
      items: [
        { id: 'controller', label: 'Controller', icon: 'controller' },
        { id: 'process', label: 'Controlled Process', icon: 'process' },
        { id: 'actuator', label: 'Actuator', icon: 'actuator' },
        { id: 'sensor', label: 'Sensor', icon: 'sensor' }
      ] as ComponentItem[]
    },
    {
      name: 'Connection Types',
      expanded: true,
      isDraggable: false,
      items: [
        {
          id: 'control-connection',
          label: 'Control Action',
          lineStyle: 'solid',
          description: 'Represents control commands sent from controllers to actuators or processes'
        },
        {
          id: 'feedback-connection',
          label: 'Feedback',
          lineStyle: 'dashed',
          description: 'Represents information flowing back from sensors or processes to controllers'
        }
      ] as ConnectionItem[]
    },
    {
      name: 'Annotations',
      expanded: true,
      items: [
        { id: 'text', label: 'Text Annotation', icon: 'text' },
        { id: 'group', label: 'Group', icon: 'group' }
      ] as ComponentItem[]
    },
    {
      name: 'Export / Reports',
      expanded: true,
      items: [
        { id: 'export-diagram', label: 'Export Diagram', icon: 'export' },
      ] as ComponentItem[]
    }
  ];

  searchQuery: string = '';
  searchResults: any[] = [];

  toggleCategory(category: Category): void {
    category.expanded = !category.expanded;
  }

  onDragStart(event: DragEvent, componentType: string): void {
    if (event.dataTransfer) {
      event.dataTransfer.setData('componentType', componentType);
      event.dataTransfer.effectAllowed = 'copy';
    }
  }

  search(): void {
    if (!this.searchQuery.trim()) {
      this.searchResults = [];
      return;
    }

    const query = this.searchQuery.toLowerCase();
    this.searchResults = [];

    this.categories.forEach(category => {
      const matches = category.items.filter(item =>
        item.label.toLowerCase().includes(query)
      );
      this.searchResults.push(...matches);
    });
  }

  getConnectionColor(connectionId: string): string {
    switch (connectionId) {
      case 'control-connection':
        return '#000000'; // Black for control actions
      case 'feedback-connection':
        return '#000000'; // Black for feedback
      default:
        return '#000000'; // Default to black
    }
  }

  isConnectionItem(item: BaseItem): item is ConnectionItem {
    return 'lineStyle' in item && 'description' in item;
  }

  isComponentItem(item: BaseItem): item is ComponentItem {
    return 'icon' in item;
  }

  getConnectionItems(category: Category): ConnectionItem[] {
    return category.items as ConnectionItem[];
  }

  getComponentItems(category: Category): ComponentItem[] {
    return category.items as ComponentItem[];
  }

  onItemClick(itemId: string): void {
    if (itemId === 'export-diagram') {
      this.exportDiagram.emit();
    }
  }
} 