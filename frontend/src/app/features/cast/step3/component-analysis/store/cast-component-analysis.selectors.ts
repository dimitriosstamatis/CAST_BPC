import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CastComponentAnalysisState, selectAll } from './cast-component-analysis.reducer';

export const selectCastComponentAnalysisState =
    createFeatureSelector<CastComponentAnalysisState>('castComponentAnalyses');

export const selectAllAnalyses = createSelector(selectCastComponentAnalysisState, selectAll);

export const selectLoading = createSelector(selectCastComponentAnalysisState, (s) => s.loading);
export const selectError = createSelector(selectCastComponentAnalysisState, (s) => s.error);
export const selectSelectedComponentId = createSelector(selectCastComponentAnalysisState, (s) => s.selectedComponentId);
export const selectSearchQuery = createSelector(selectCastComponentAnalysisState, (s) => s.searchQuery);

export const selectSelectedAnalysis = createSelector(
    selectAllAnalyses,
    selectSelectedComponentId,
    (analyses, componentId) =>
        componentId ? analyses.find((a) => a.componentId === componentId) ?? null : null,
);
