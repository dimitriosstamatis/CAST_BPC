import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, mergeMap, catchError, delay } from 'rxjs/operators';
import { CastSystemicFactorService } from '../../../../../shared/services/cast/cast-systemic-factor.service';
import * as SystemicActions from './cast-systemic.actions';

@Injectable()
export class CastSystemicEffects {
  private actions$ = inject(Actions);
  private service = inject(CastSystemicFactorService);

  // --- Load ---
  loadCategories$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SystemicActions.loadSystemicCategories),
      mergeMap((action) =>
        this.service.getCastSystemicCategoriesByProject(action.projectId).pipe(
          map((categories) => SystemicActions.loadSystemicCategoriesSuccess({ categories })),
          catchError((error) => of(SystemicActions.loadSystemicCategoriesFailure({ error })))
        )
      )
    )
  );

  // --- Category CRUD ---
  createCategory$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SystemicActions.createCategory),
      mergeMap((action) =>
        this.service.createCastSystemicCategory(action.input).pipe(
          map((category) => SystemicActions.createCategorySuccess({ category })),
          catchError((error) => of(SystemicActions.createCategoryFailure({ error })))
        )
      )
    )
  );

  updateCategory$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SystemicActions.updateCategory),
      mergeMap((action) =>
        this.service.updateCastSystemicCategory(action.input).pipe(
          map((category) => SystemicActions.updateCategorySuccess({ category })),
          catchError((error) => of(SystemicActions.updateCategoryFailure({ error })))
        )
      )
    )
  );

  deleteCategory$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SystemicActions.deleteCategory),
      mergeMap((action) =>
        this.service.deleteCastSystemicCategory(action.id, action.projectId).pipe(
          map(() => SystemicActions.deleteCategorySuccess({ id: action.id })),
          catchError((error) => of(SystemicActions.deleteCategoryFailure({ error })))
        )
      )
    )
  );

  // --- Factor CRUD ---
  createFactor$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SystemicActions.createFactor),
      mergeMap((action) =>
        this.service.createCastSystemicFactor(action.input).pipe(
          map((factor) => SystemicActions.createFactorSuccess({ factor })),
          catchError((error) => of(SystemicActions.createFactorFailure({ error })))
        )
      )
    )
  );

  updateFactor$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SystemicActions.updateFactor),
      mergeMap((action) =>
        this.service.updateCastSystemicFactor(action.input).pipe(
          map((factor) => SystemicActions.updateFactorSuccess({ factor })),
          catchError((error) => of(SystemicActions.updateFactorFailure({ error })))
        )
      )
    )
  );

  deleteFactor$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SystemicActions.deleteFactor),
      mergeMap((action) =>
        this.service.deleteCastSystemicFactor(action.id, action.projectId).pipe(
          map((deleted) => SystemicActions.deleteFactorSuccess({ id: deleted.id, categoryId: deleted.categoryId })),
          catchError((error) => of(SystemicActions.deleteFactorFailure({ error })))
        )
      )
    )
  );

  // --- Orchestration: Toasts ---
  createSuccessToast$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SystemicActions.createCategorySuccess, SystemicActions.createFactorSuccess),
      map(() => SystemicActions.showToast({ message: 'Created successfully' }))
    )
  );

  updateSuccessToast$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SystemicActions.updateCategorySuccess, SystemicActions.updateFactorSuccess),
      map(() => SystemicActions.showToast({ message: 'Updated successfully' }))
    )
  );

  deleteSuccessToast$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SystemicActions.deleteCategorySuccess, SystemicActions.deleteFactorSuccess),
      map(() => SystemicActions.showToast({ message: 'Deleted successfully' }))
    )
  );

  error$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        SystemicActions.loadSystemicCategoriesFailure,
        SystemicActions.createCategoryFailure,
        SystemicActions.updateCategoryFailure,
        SystemicActions.deleteCategoryFailure,
        SystemicActions.createFactorFailure,
        SystemicActions.updateFactorFailure,
        SystemicActions.deleteFactorFailure
      ),
      map((action) => SystemicActions.showToast({ message: `Error: ${action.error?.message || 'Unknown error'}` }))
    )
  );

  hideToast$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SystemicActions.showToast),
      delay(3000),
      map(() => SystemicActions.hideToast())
    )
  );
}