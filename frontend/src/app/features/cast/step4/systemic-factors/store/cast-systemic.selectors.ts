import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CastSystemicState, selectAll } from './cast-systemic.reducer';

export const selectCastSystemicState =
  createFeatureSelector<CastSystemicState>('castSystemic');

export const selectAllCategories = createSelector(selectCastSystemicState, selectAll);

export const selectLoading = createSelector(selectCastSystemicState, (s) => s.loading);
export const selectError = createSelector(selectCastSystemicState, (s) => s.error);

export const selectShowCategoryModal = createSelector(selectCastSystemicState, (s) => s.showCategoryModal);
export const selectEditingCategory = createSelector(selectCastSystemicState, (s) => s.editingCategory);

export const selectShowFactorModal = createSelector(selectCastSystemicState, (s) => s.showFactorModal);
export const selectEditingFactor = createSelector(selectCastSystemicState, (s) => s.editingFactor);
export const selectFactorTargetCategoryId = createSelector(selectCastSystemicState, (s) => s.factorTargetCategoryId);

export const selectShowToast = createSelector(selectCastSystemicState, (s) => s.showToast);
export const selectToastMessage = createSelector(selectCastSystemicState, (s) => s.toastMessage);