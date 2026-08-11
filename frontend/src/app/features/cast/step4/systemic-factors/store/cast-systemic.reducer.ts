import { createReducer, on } from '@ngrx/store';
import { createEntityAdapter, EntityAdapter, EntityState } from '@ngrx/entity';
import * as SystemicActions from './cast-systemic.actions';
import {
  CastSystemicCategory,
  CastSystemicFactor,
} from '../../../../../shared/models/cast/cast-systemic-factor.model';

export interface CastSystemicState extends EntityState<CastSystemicCategory> {
  loading: boolean;
  error: any;
  showCategoryModal: boolean;
  editingCategory: CastSystemicCategory | null;
  showFactorModal: boolean;
  editingFactor: CastSystemicFactor | null;
  factorTargetCategoryId: number | null;
  showToast: boolean;
  toastMessage: string;
}

export const castSystemicAdapter: EntityAdapter<CastSystemicCategory> =
  createEntityAdapter<CastSystemicCategory>();

export const selectAll = castSystemicAdapter.getSelectors().selectAll;

export const initialState: CastSystemicState = castSystemicAdapter.getInitialState({
  loading: false,
  error: null,
  showCategoryModal: false,
  editingCategory: null,
  showFactorModal: false,
  editingFactor: null,
  factorTargetCategoryId: null,
  showToast: false,
  toastMessage: '',
});

export const castSystemicReducer = createReducer(
  initialState,

  // --- Load ---
  on(SystemicActions.loadSystemicCategories, (state) => ({ ...state, loading: true, error: null })),
  on(SystemicActions.loadSystemicCategoriesSuccess, (state, { categories }) =>
    castSystemicAdapter.setAll(categories, { ...state, loading: false, error: null })
  ),
  on(SystemicActions.loadSystemicCategoriesFailure, (state, { error }) => ({ ...state, loading: false, error })),

  // --- Category ---
  on(SystemicActions.createCategorySuccess, (state, { category }) =>
    castSystemicAdapter.addOne(category, { ...state, showCategoryModal: false, editingCategory: null })
  ),
  on(SystemicActions.updateCategorySuccess, (state, { category }) =>
    castSystemicAdapter.updateOne(
      { id: category.id, changes: category },
      { ...state, showCategoryModal: false, editingCategory: null }
    )
  ),
  on(SystemicActions.deleteCategorySuccess, (state, { id }) =>
    castSystemicAdapter.removeOne(id, state)
  ),

  // --- Factor ---
  on(SystemicActions.createFactorSuccess, (state, { factor }) => {
    const category = state.entities[factor.categoryId];
    if (!category) return state;
    const factors = [...(category.factors ?? []), factor];
    return castSystemicAdapter.updateOne(
      { id: factor.categoryId, changes: { factors } },
      { ...state, showFactorModal: false, editingFactor: null, factorTargetCategoryId: null }
    );
  }),
  on(SystemicActions.updateFactorSuccess, (state, { factor }) => {
    const category = state.entities[factor.categoryId];
    if (!category) return state;
    const factors = (category.factors ?? []).map((f) => (f.id === factor.id ? factor : f));
    return castSystemicAdapter.updateOne(
      { id: factor.categoryId, changes: { factors } },
      { ...state, showFactorModal: false, editingFactor: null, factorTargetCategoryId: null }
    );
  }),
  on(SystemicActions.deleteFactorSuccess, (state, { id, categoryId }) => {
    const category = state.entities[categoryId];
    if (!category) return state;
    const factors = (category.factors ?? []).filter((f) => f.id !== id);
    return castSystemicAdapter.updateOne({ id: categoryId, changes: { factors } }, state);
  }),

  // --- UI: Category-Modal ---
  on(SystemicActions.openCategoryModal, (state) => ({ ...state, showCategoryModal: true, editingCategory: null })),
  on(SystemicActions.openEditCategoryModal, (state, { category }) => ({ ...state, showCategoryModal: true, editingCategory: category })),
  on(SystemicActions.closeCategoryModal, (state) => ({ ...state, showCategoryModal: false, editingCategory: null })),

  // --- UI: Factor-Modal ---
  on(SystemicActions.openFactorModal, (state, { categoryId }) => ({ ...state, showFactorModal: true, editingFactor: null, factorTargetCategoryId: categoryId })),
  on(SystemicActions.openEditFactorModal, (state, { factor, categoryId }) => ({ ...state, showFactorModal: true, editingFactor: factor, factorTargetCategoryId: categoryId })),
  on(SystemicActions.closeFactorModal, (state) => ({ ...state, showFactorModal: false, editingFactor: null, factorTargetCategoryId: null })),

  // --- Toast ---
  on(SystemicActions.showToast, (state, { message }) => ({ ...state, showToast: true, toastMessage: message })),
  on(SystemicActions.hideToast, (state) => ({ ...state, showToast: false, toastMessage: '' })),
);