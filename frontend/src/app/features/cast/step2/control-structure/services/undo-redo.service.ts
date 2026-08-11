import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Store } from '@ngrx/store';
import { ExtendedNode, Link } from '../store/control-structure.state';

export interface HistoryState {
    nodes: ExtendedNode[];
    links: Link[];
    showGrid: boolean;
    timestamp: number;
    projectId: number;
    deletedNodeIds: string[];
    deletedLinkIds: string[];
}

@Injectable({
    providedIn: 'root',
})
export class UndoRedoService {
    private readonly HISTORY_KEY_PREFIX = 'controlStructureHistory';
    private readonly FUTURE_KEY_PREFIX = 'controlStructureFuture';
    private readonly MAX_HISTORY_SIZE = 50;

    private history: HistoryState[] = [];
    private future: HistoryState[] = [];
    private currentProjectId: number | null = null;

    constructor(@Inject(PLATFORM_ID) private platformId: Object) {
        // History will be loaded when setCurrentProject is called
    }

    private isBrowser(): boolean {
        return isPlatformBrowser(this.platformId);
    }

    /**
     * Set the current project and load its history
     */
    setCurrentProject(projectId: number): void {
        if (this.currentProjectId === projectId) {
            return; // Already on the same project
        }

        // Save current project's history before switching
        if (this.currentProjectId !== null) {
            this.saveHistoryToStorage();
        }

        // Switch to new project
        this.currentProjectId = projectId;
        this.history = [];
        this.future = [];

        // Load the new project's history
        if (this.isBrowser()) {
            this.loadHistoryFromStorage();
        }
    }

    /**
     * Get the current project ID
     */
    getCurrentProjectId(): number | null {
        return this.currentProjectId;
    }

    /**
     * Save current state to history and clear future states
     */
    saveState(
        nodes: ExtendedNode[],
        links: Link[],
        showGrid: boolean,
        deletedNodeIds: string[],
        deletedLinkIds: string[],
    ): void {
        if (!this.isBrowser() || this.currentProjectId === null) return;

        const state: HistoryState = {
            nodes: this.deepClone(nodes),
            links: this.deepClone(links),
            deletedNodeIds: this.deepClone(deletedNodeIds),
            deletedLinkIds: this.deepClone(deletedLinkIds),
            showGrid,
            timestamp: Date.now(),
            projectId: this.currentProjectId,
        };

        // Add to history
        this.history.push(state);

        // Limit history size
        if (this.history.length > this.MAX_HISTORY_SIZE) {
            this.history.shift();
        }

        // Clear future states when new action is performed
        this.future = [];

        this.saveHistoryToStorage();
    }

    /**
     * Get the previous state for undo
     */
    undo(): HistoryState | null {
        if (!this.isBrowser() || this.currentProjectId === null || this.history.length === 0) return null;

        const currentState = this.history.pop()!;

        // Verify the state belongs to the current project
        if (currentState.projectId !== this.currentProjectId) {
            console.warn('Undo state project mismatch, clearing history');
            this.clearHistory();
            return null;
        }

        this.future.unshift(currentState);

        // Limit future size
        if (this.future.length > this.MAX_HISTORY_SIZE) {
            this.future.pop();
        }

        this.saveHistoryToStorage();

        // Return the previous state (or null if no more history)
        const previousState = this.history.length > 0 ? this.history[this.history.length - 1] : null;

        // Verify the previous state also belongs to the current project
        if (previousState && previousState.projectId !== this.currentProjectId) {
            console.warn('Previous state project mismatch, clearing history');
            this.clearHistory();
            return null;
        }

        return previousState;
    }

    /**
     * Get the next state for redo
     */
    redo(): HistoryState | null {
        if (!this.isBrowser() || this.currentProjectId === null || this.future.length === 0) return null;

        const nextState = this.future.shift()!;

        // Verify the state belongs to the current project
        if (nextState.projectId !== this.currentProjectId) {
            console.warn('Redo state project mismatch, clearing history');
            this.clearHistory();
            return null;
        }

        this.history.push(nextState);

        this.saveHistoryToStorage();

        return nextState;
    }

    /**
     * Check if undo is available for the current project
     */
    canUndo(): boolean {
        return this.currentProjectId !== null && this.history.length > 0;
    }

    /**
     * Check if redo is available for the current project
     */
    canRedo(): boolean {
        return this.currentProjectId !== null && this.future.length > 0;
    }

    /**
     * Clear all history for the current project
     */
    clearHistory(): void {
        this.history = [];
        this.future = [];
        if (this.isBrowser() && this.currentProjectId !== null) {
            localStorage.removeItem(this.getHistoryKey());
            localStorage.removeItem(this.getFutureKey());
        }
    }

    /**
     * Clear history for all projects (cleanup method)
     */
    clearAllHistory(): void {
        if (!this.isBrowser()) return;

        // Clear current project history
        this.clearHistory();

        // Clear any orphaned history keys (for cleanup)
        const keysToRemove: string[] = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && (key.startsWith(this.HISTORY_KEY_PREFIX) || key.startsWith(this.FUTURE_KEY_PREFIX))) {
                keysToRemove.push(key);
            }
        }
        keysToRemove.forEach((key) => localStorage.removeItem(key));
    }

    /**
     * Get current history size
     */
    getHistorySize(): number {
        return this.history.length;
    }

    /**
     * Get current future size
     */
    getFutureSize(): number {
        return this.future.length;
    }

    private getHistoryKey(): string {
        return `${this.HISTORY_KEY_PREFIX}_${this.currentProjectId}`;
    }

    private getFutureKey(): string {
        return `${this.FUTURE_KEY_PREFIX}_${this.currentProjectId}`;
    }

    private loadHistoryFromStorage(): void {
        if (this.currentProjectId === null) return;

        try {
            const historyData = localStorage.getItem(this.getHistoryKey());
            const futureData = localStorage.getItem(this.getFutureKey());

            if (historyData) {
                const parsedHistory = JSON.parse(historyData);
                // Validate that all states belong to the current project
                this.history = parsedHistory.filter((state: HistoryState) => state.projectId === this.currentProjectId);
            }

            if (futureData) {
                const parsedFuture = JSON.parse(futureData);
                // Validate that all states belong to the current project
                this.future = parsedFuture.filter((state: HistoryState) => state.projectId === this.currentProjectId);
            }
        } catch (error) {
            console.warn('Failed to load undo/redo history from localStorage:', error);
            this.clearHistory();
        }
    }

    private saveHistoryToStorage(): void {
        if (this.currentProjectId === null) return;

        try {
            localStorage.setItem(this.getHistoryKey(), JSON.stringify(this.history));
            localStorage.setItem(this.getFutureKey(), JSON.stringify(this.future));
        } catch (error) {
            console.warn('Failed to save undo/redo history to localStorage:', error);
        }
    }

    private deepClone<T>(obj: T): T {
        if (obj === null || typeof obj !== 'object') return obj;
        if (obj instanceof Date) return new Date(obj.getTime()) as unknown as T;
        if (obj instanceof Array) return obj.map((item) => this.deepClone(item)) as unknown as T;
        if (typeof obj === 'object') {
            const clonedObj = {} as T;
            for (const key in obj) {
                if (obj.hasOwnProperty(key)) {
                    clonedObj[key] = this.deepClone(obj[key]);
                }
            }
            return clonedObj;
        }
        return obj;
    }
}
