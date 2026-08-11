import { createReducer, on } from '@ngrx/store';
import * as UiActions from './ui.actions';

export interface UiState {
    isSidebarOpen: boolean;
    currentSection: string;
    toast: {
        show: boolean;
        message: string;
        severity: 'success' | 'error' | 'info';
    };
}

export const initialState: UiState = {
    isSidebarOpen: false,
    currentSection: 'dashboard',
    toast: {
        show: false,
        message: '',
        severity: 'info'
    }
};

export const uiReducer = createReducer(
    initialState,

    on(UiActions.toggleSidebar, state => ({
        ...state,
        isSidebarOpen: !state.isSidebarOpen
    })),

    on(UiActions.setSidebarState, (state, { isOpen }) => ({
        ...state,
        isSidebarOpen: isOpen
    })),

    on(UiActions.setCurrentSection, (state, { section }) => ({
        ...state,
        currentSection: section
    })),

    on(UiActions.showToast, (state, { message, severity }) => ({
        ...state,
        toast: {
            show: true,
            message,
            severity
        }
    })),

    on(UiActions.hideToast, state => ({
        ...state,
        toast: {
            ...state.toast,
            show: false
        }
    }))
); 