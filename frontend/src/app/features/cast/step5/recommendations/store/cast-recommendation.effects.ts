import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, mergeMap, catchError, delay } from 'rxjs/operators';
import { CastRecommendationService } from '../../../../../shared/services/cast/cast-recommendation.service';
import * as RecommendationActions from './cast-recommendation.actions';

@Injectable()
export class CastRecommendationEffects {
  private actions$ = inject(Actions);
  private service = inject(CastRecommendationService);

  load$ = createEffect(() =>
    this.actions$.pipe(
      ofType(RecommendationActions.loadRecommendations),
      mergeMap((action) =>
        this.service.getCastRecommendationsByProject(action.projectId).pipe(
          map((recommendations) => RecommendationActions.loadRecommendationsSuccess({ recommendations })),
          catchError((error) => of(RecommendationActions.loadRecommendationsFailure({ error })))
        )
      )
    )
  );

  create$ = createEffect(() =>
    this.actions$.pipe(
      ofType(RecommendationActions.createRecommendation),
      mergeMap((action) =>
        this.service.createCastRecommendation(action.input).pipe(
          map((recommendation) => RecommendationActions.createRecommendationSuccess({ recommendation })),
          catchError((error) => of(RecommendationActions.createRecommendationFailure({ error })))
        )
      )
    )
  );

  update$ = createEffect(() =>
    this.actions$.pipe(
      ofType(RecommendationActions.updateRecommendation),
      mergeMap((action) =>
        this.service.updateCastRecommendation(action.input).pipe(
          map((recommendation) => RecommendationActions.updateRecommendationSuccess({ recommendation })),
          catchError((error) => of(RecommendationActions.updateRecommendationFailure({ error })))
        )
      )
    )
  );

  delete$ = createEffect(() =>
    this.actions$.pipe(
      ofType(RecommendationActions.deleteRecommendation),
      mergeMap((action) =>
        this.service.deleteCastRecommendation(action.id, action.projectId).pipe(
          map(() => RecommendationActions.deleteRecommendationSuccess({ id: action.id })),
          catchError((error) => of(RecommendationActions.deleteRecommendationFailure({ error })))
        )
      )
    )
  );

  // --- Toasts ---
  successToast$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        RecommendationActions.createRecommendationSuccess,
        RecommendationActions.updateRecommendationSuccess,
        RecommendationActions.deleteRecommendationSuccess,
      ),
      map((action) => {
        const messages: Record<string, string> = {
          [RecommendationActions.createRecommendationSuccess.type]: 'Created successfully',
          [RecommendationActions.updateRecommendationSuccess.type]: 'Updated successfully',
          [RecommendationActions.deleteRecommendationSuccess.type]: 'Deleted successfully',
        };
        return RecommendationActions.showToast({ message: messages[action.type] });
      })
    )
  );

  error$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        RecommendationActions.loadRecommendationsFailure,
        RecommendationActions.createRecommendationFailure,
        RecommendationActions.updateRecommendationFailure,
        RecommendationActions.deleteRecommendationFailure,
      ),
      map((action) => RecommendationActions.showToast({ message: `Error: ${action.error?.message || 'Unknown error'}` }))
    )
  );

  hideToast$ = createEffect(() =>
    this.actions$.pipe(
      ofType(RecommendationActions.showToast),
      delay(3000),
      map(() => RecommendationActions.hideToast())
    )
  );
}