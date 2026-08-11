import { Injectable } from '@angular/core';
import { StpaGraph, StpaNode, StpaNodeType, StpaEdge } from '../models/graph.types';

@Injectable({
  providedIn: 'root'
})
export class StpaValidatorService {
  validateGraph(graph: StpaGraph): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Check if there's at least one controller
    const controllers = graph.nodes.filter((n: StpaNode) => n.type === StpaNodeType.CONTROLLER);
    if (controllers.length === 0) {
      errors.push('At least one controller is required');
    }

    // Check if there's at least one controlled process
    const controlledProcesses = graph.nodes.filter((n: StpaNode) => n.type === StpaNodeType.CONTROLLED_PROCESS);
    if (controlledProcesses.length === 0) {
      errors.push('At least one controlled process is required');
    }

    // Check for isolated nodes (nodes with no connections)
    graph.nodes.forEach((node: StpaNode) => {
      const hasConnections = graph.edges.some((edge: StpaEdge) =>
        edge.source === node.id || edge.target === node.id
      );
      if (!hasConnections) {
        errors.push(`Node "${node.label}" has no connections`);
      }
    });

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  findControlLoops(graph: StpaGraph): string[][] {
    const loops: string[][] = [];
    const visited = new Set<string>();
    const recursionStack = new Set<string>();

    const dfs = (currentId: string, path: string[]): void => {
      if (recursionStack.has(currentId)) {
        // Found a cycle
        const cycleStart = path.indexOf(currentId);
        if (cycleStart !== -1) {
          loops.push(path.slice(cycleStart));
        }
        return;
      }

      if (visited.has(currentId)) {
        return;
      }

      visited.add(currentId);
      recursionStack.add(currentId);

      const currentNode = graph.nodes.find((n: StpaNode) => n.id === currentId);
      if (!currentNode) return;

      // Find outgoing connections
      const outgoingConnections = graph.edges.filter((e: StpaEdge) => e.source === currentId || e.target === currentId);

      outgoingConnections.forEach((edge: StpaEdge) => {
        const nextId = edge.source === currentId ? edge.target : edge.source;
        dfs(nextId, [...path, currentId]);
      });

      recursionStack.delete(currentId);
    };

    graph.nodes.forEach((node: StpaNode) => {
      if (!visited.has(node.id)) {
        dfs(node.id, []);
      }
    });

    return loops;
  }
} 