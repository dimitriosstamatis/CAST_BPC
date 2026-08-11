import { createFeatureSelector, createSelector } from '@ngrx/store';
import { UiState } from './ui.reducer';

export const selectUiState = createFeatureSelector<UiState>('ui');

export const selectIsSidebarOpen = createSelector(
    selectUiState,
    state => state.isSidebarOpen
);

export const selectCurrentSection = createSelector(
    selectUiState,
    state => state.currentSection
);

export const selectToast = createSelector(
    selectUiState,
    state => state.toast
); 