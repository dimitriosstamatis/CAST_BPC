import { createReducer, on } from '@ngrx/store';
import { createEntityAdapter, EntityAdapter, EntityState } from '@ngrx/entity';
import * as RecommendationActions from './cast-recommendation.actions';
import { CastRecommendation } from '../../../../../shared/models/cast/cast-recommendation.model';

export interface CastRecommendationState extends EntityState<CastRecommendation> {
  loading: boolean;
  error: any;
  showModal: boolean;
  editingRecommendation: CastRecommendation | null;
  showToast: boolean;
  toastMessage: string;
}

export const castRecommendationAdapter: EntityAdapter<CastRecommendation> =
  createEntityAdapter<CastRecommendation>();

export const selectAll = castRecommendationAdapter.getSelectors().selectAll;

export const initialState: CastRecommendationState = castRecommendationAdapter.getInitialState({
  loading: false,
  error: null,
  showModal: false,
  editingRecommendation: null,
  showToast: false,
  toastMessage: '',
});

export const castRecommendationReducer = createReducer(
  initialState,

  // --- Load ---
  on(RecommendationActions.loadRecommendations, (state) => ({ ...state, loading: true, error: null })),
  on(RecommendationActions.loadRecommendationsSuccess, (state, { recommendations }) =>
    castRecommendationAdapter.setAll(recommendations, { ...state, loading: false, error: null })
  ),
  on(RecommendationActions.loadRecommendationsFailure, (state, { error }) => ({ ...state, loading: false, error })),

  // --- CRUD ---
  on(RecommendationActions.createRecommendationSuccess, (state, { recommendation }) =>
    castRecommendationAdapter.addOne(recommendation, { ...state, showModal: false, editingRecommendation: null })
  ),
  on(RecommendationActions.updateRecommendationSuccess, (state, { recommendation }) =>
    castRecommendationAdapter.updateOne(
      { id: recommendation.id, changes: recommendation },
      { ...state, showModal: false, editingRecommendation: null }
    )
  ),
  on(RecommendationActions.deleteRecommendationSuccess, (state, { id }) =>
    castRecommendationAdapter.removeOne(id, state)
  ),

  // --- UI ---
  on(RecommendationActions.openRecommendationModal, (state) => ({ ...state, showModal: true, editingRecommendation: null })),
  on(RecommendationActions.openEditRecommendationModal, (state, { recommendation }) => ({ ...state, showModal: true, editingRecommendation: recommendation })),
  on(RecommendationActions.closeRecommendationModal, (state) => ({ ...state, showModal: false, editingRecommendation: null })),

  on(RecommendationActions.showToast, (state, { message }) => ({ ...state, showToast: true, toastMessage: message })),
  on(RecommendationActions.hideToast, (state) => ({ ...state, showToast: false, toastMessage: '' })),
);