import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CastRecommendationState, selectAll } from './cast-recommendation.reducer';
import { CastRecommendation } from '../../../../../shared/models/cast/cast-recommendation.model';

export const selectCastRecommendationState =
  createFeatureSelector<CastRecommendationState>('castRecommendations');

export const selectAllRecommendations = createSelector(selectCastRecommendationState, selectAll);

export const selectLoading = createSelector(selectCastRecommendationState, (s) => s.loading);
export const selectError = createSelector(selectCastRecommendationState, (s) => s.error);
export const selectShowModal = createSelector(selectCastRecommendationState, (s) => s.showModal);
export const selectEditingRecommendation = createSelector(selectCastRecommendationState, (s) => s.editingRecommendation);
export const selectShowToast = createSelector(selectCastRecommendationState, (s) => s.showToast);
export const selectToastMessage = createSelector(selectCastRecommendationState, (s) => s.toastMessage);

export interface RecommendationGroup {
  componentId: string | null; 
  recommendations: CastRecommendation[];
}

export const selectGroupedRecommendations = createSelector(
  selectAllRecommendations,
  (recommendations): RecommendationGroup[] => {
    const groups = new Map<string | null, CastRecommendation[]>();
    for (const rec of recommendations) {
      const key = rec.componentId ?? null;
      const list = groups.get(key) ?? [];
      list.push(rec);
      groups.set(key, list);
    }
    return [...groups.entries()]
      .map(([componentId, recs]) => ({ componentId, recommendations: recs }))
      .sort((a, b) => {
        if (a.componentId === null) return 1;
        if (b.componentId === null) return -1;
        return a.componentId.localeCompare(b.componentId);
      });
  }
);