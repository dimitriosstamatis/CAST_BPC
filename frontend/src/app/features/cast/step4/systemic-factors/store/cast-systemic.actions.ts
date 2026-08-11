import { createAction, props } from '@ngrx/store';
import {
  CastSystemicCategory,
  CastSystemicCategoryCreateInput,
  CastSystemicCategoryUpdateInput,
  CastSystemicFactor,
  CastSystemicFactorCreateInput,
  CastSystemicFactorUpdateInput,
} from '../../../../../shared/models/cast/cast-systemic-factor.model';

// --- Load categories (with nested factors) by project ---
export const loadSystemicCategories = createAction(
  '[CastSystemic] Load Categories',
  props<{ projectId: number }>()
);
export const loadSystemicCategoriesSuccess = createAction(
  '[CastSystemic] Load Categories Success',
  props<{ categories: CastSystemicCategory[] }>()
);
export const loadSystemicCategoriesFailure = createAction(
  '[CastSystemic] Load Categories Failure',
  props<{ error: any }>()
);

// --- Category CRUD ---
export const createCategory = createAction(
  '[CastSystemic] Create Category',
  props<{ input: CastSystemicCategoryCreateInput }>()
);
export const createCategorySuccess = createAction(
  '[CastSystemic] Create Category Success',
  props<{ category: CastSystemicCategory }>()
);
export const createCategoryFailure = createAction(
  '[CastSystemic] Create Category Failure',
  props<{ error: any }>()
);

export const updateCategory = createAction(
  '[CastSystemic] Update Category',
  props<{ input: CastSystemicCategoryUpdateInput }>()
);
export const updateCategorySuccess = createAction(
  '[CastSystemic] Update Category Success',
  props<{ category: CastSystemicCategory }>()
);
export const updateCategoryFailure = createAction(
  '[CastSystemic] Update Category Failure',
  props<{ error: any }>()
);

export const deleteCategory = createAction(
  '[CastSystemic] Delete Category',
  props<{ id: number; projectId: number }>()
);
export const deleteCategorySuccess = createAction(
  '[CastSystemic] Delete Category Success',
  props<{ id: number }>()
);
export const deleteCategoryFailure = createAction(
  '[CastSystemic] Delete Category Failure',
  props<{ error: any }>()
);

// --- Factor CRUD ---
export const createFactor = createAction(
  '[CastSystemic] Create Factor',
  props<{ input: CastSystemicFactorCreateInput }>()
);
export const createFactorSuccess = createAction(
  '[CastSystemic] Create Factor Success',
  props<{ factor: CastSystemicFactor }>()
);
export const createFactorFailure = createAction(
  '[CastSystemic] Create Factor Failure',
  props<{ error: any }>()
);

export const updateFactor = createAction(
  '[CastSystemic] Update Factor',
  props<{ input: CastSystemicFactorUpdateInput }>()
);
export const updateFactorSuccess = createAction(
  '[CastSystemic] Update Factor Success',
  props<{ factor: CastSystemicFactor }>()
);
export const updateFactorFailure = createAction(
  '[CastSystemic] Update Factor Failure',
  props<{ error: any }>()
);

export const deleteFactor = createAction(
  '[CastSystemic] Delete Factor',
  props<{ id: number; projectId: number; categoryId: number }>()
);
export const deleteFactorSuccess = createAction(
  '[CastSystemic] Delete Factor Success',
  props<{ id: number; categoryId: number }>()
);
export const deleteFactorFailure = createAction(
  '[CastSystemic] Delete Factor Failure',
  props<{ error: any }>()
);

// --- UI: modals + editing context ---
export const openCategoryModal = createAction('[CastSystemic] Open Category Modal');
export const openEditCategoryModal = createAction(
  '[CastSystemic] Open Edit Category Modal',
  props<{ category: CastSystemicCategory }>()
);
export const closeCategoryModal = createAction('[CastSystemic] Close Category Modal');

export const openFactorModal = createAction(
  '[CastSystemic] Open Factor Modal',
  props<{ categoryId: number }>()
);
export const openEditFactorModal = createAction(
  '[CastSystemic] Open Edit Factor Modal',
  props<{ factor: CastSystemicFactor; categoryId: number }>()
);
export const closeFactorModal = createAction('[CastSystemic] Close Factor Modal');

// --- Toast ---
export const showToast = createAction('[CastSystemic] Show Toast', props<{ message: string }>());
export const hideToast = createAction('[CastSystemic] Hide Toast');