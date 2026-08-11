import { createAction, props } from '@ngrx/store';
import {
  CastRecommendation,
  CastRecommendationCreateInput,
  CastRecommendationUpdateInput,
} from '../../../../../shared/models/cast/cast-recommendation.model';

// --- Load by project ---
export const loadRecommendations = createAction(
  '[CastRecommendation] Load',
  props<{ projectId: number }>()
);
export const loadRecommendationsSuccess = createAction(
  '[CastRecommendation] Load Success',
  props<{ recommendations: CastRecommendation[] }>()
);
export const loadRecommendationsFailure = createAction(
  '[CastRecommendation] Load Failure',
  props<{ error: any }>()
);

// --- CRUD ---
export const createRecommendation = createAction(
  '[CastRecommendation] Create',
  props<{ input: CastRecommendationCreateInput }>()
);
export const createRecommendationSuccess = createAction(
  '[CastRecommendation] Create Success',
  props<{ recommendation: CastRecommendation }>()
);
export const createRecommendationFailure = createAction(
  '[CastRecommendation] Create Failure',
  props<{ error: any }>()
);

export const updateRecommendation = createAction(
  '[CastRecommendation] Update',
  props<{ input: CastRecommendationUpdateInput }>()
);
export const updateRecommendationSuccess = createAction(
  '[CastRecommendation] Update Success',
  props<{ recommendation: CastRecommendation }>()
);
export const updateRecommendationFailure = createAction(
  '[CastRecommendation] Update Failure',
  props<{ error: any }>()
);

export const deleteRecommendation = createAction(
  '[CastRecommendation] Delete',
  props<{ id: number; projectId: number }>()
);
export const deleteRecommendationSuccess = createAction(
  '[CastRecommendation] Delete Success',
  props<{ id: number }>()
);
export const deleteRecommendationFailure = createAction(
  '[CastRecommendation] Delete Failure',
  props<{ error: any }>()
);

// --- UI: Modal + Toast ---
export const openRecommendationModal = createAction('[CastRecommendation] Open Modal');
export const openEditRecommendationModal = createAction(
  '[CastRecommendation] Open Edit Modal',
  props<{ recommendation: CastRecommendation }>()
);
export const closeRecommendationModal = createAction('[CastRecommendation] Close Modal');

export const showToast = createAction('[CastRecommendation] Show Toast', props<{ message: string }>());
export const hideToast = createAction('[CastRecommendation] Hide Toast');