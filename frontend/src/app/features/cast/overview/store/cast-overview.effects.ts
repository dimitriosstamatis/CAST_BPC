import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, mergeMap, catchError } from 'rxjs/operators';
import { CastOverviewService } from '../../../../shared/services/cast/cast-overview.service';
import * as OverviewActions from './cast-overview.actions';

@Injectable()
export class CastOverviewEffects {
  private actions$ = inject(Actions);
  private service = inject(CastOverviewService);

  load$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OverviewActions.loadCastOverview),
      mergeMap(() =>
        this.service.getCastOverview().pipe(
          map((overview) => OverviewActions.loadCastOverviewSuccess({ overview })),
          catchError((error) => of(OverviewActions.loadCastOverviewFailure({ error })))
        )
      )
    )
  );
  
  loadProject$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OverviewActions.loadCastProjectOverview),
      mergeMap((action) =>
        this.service.getCastProjectOverview(action.projectId).pipe(
          map((overview) => OverviewActions.loadCastProjectOverviewSuccess({ overview })),
          catchError((error) => of(OverviewActions.loadCastProjectOverviewFailure({ error })))
        )
      )
    )
  );

  setDone$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OverviewActions.setCastStepDone),
      mergeMap((action) =>
        this.service.setCastStepDone(action.input).pipe(
          map(() =>
            OverviewActions.setCastStepDoneSuccess({
              projectId: action.input.projectId,
              step: action.input.step,
              done: action.input.done,
            })
          ),
          catchError((error) => of(OverviewActions.setCastStepDoneFailure({ error })))
        )
      )
    )
  );
}