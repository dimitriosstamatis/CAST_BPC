import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, mergeMap, catchError } from 'rxjs/operators';
import { CastLossService } from '../../../../../shared/services/cast/cast-loss.service';
import * as CastLossActions from './cast-loss.actions';

@Injectable()
export class CastLossEffects {
    private actions$ = inject(Actions);
    private service = inject(CastLossService);

    loadCastLosses$ = createEffect(() =>
        this.actions$.pipe(
            ofType(CastLossActions.loadLosses),
            mergeMap(() =>
                this.service.getAllCastLosses().pipe(
                    map(losses => CastLossActions.loadLossesSuccess({ losses })),
                    catchError(error => of(CastLossActions.loadLossesFailure({ error: error.message })))
                )
            )
        )
    );

    loadCastLossesByProject$ = createEffect(() =>
        this.actions$.pipe(
            ofType(CastLossActions.loadLossesByProject),
            mergeMap(action =>
                this.service.getCastLossesByProject(action.projectId).pipe(
                    map(losses => CastLossActions.loadLossesByProjectSuccess({ losses })),
                    catchError(error => of(CastLossActions.loadLossesByProjectFailure({ error: error.message })))
                )
            )
        )
    );

    createCastLoss$ = createEffect(() =>
        this.actions$.pipe(
            ofType(CastLossActions.createLoss),
            mergeMap(action =>
                this.service.createCastLoss(action.input).pipe(
                    map(loss => CastLossActions.createLossSuccess({ loss })),
                    catchError(error => of(CastLossActions.createLossFailure({ error: error.message })))
                )
            )
        )
    );

    updateCastLoss$ = createEffect(() =>
        this.actions$.pipe(
            ofType(CastLossActions.updateLoss),
            mergeMap(action =>
                this.service.updateCastLoss(action.input).pipe(
                    map(loss => CastLossActions.updateLossSuccess({ loss })),
                    catchError(error => of(CastLossActions.updateLossFailure({ error: error.message })))
                )
            )
        )
    );

    deleteCastLoss$ = createEffect(() =>
        this.actions$.pipe(
            ofType(CastLossActions.deleteLoss),
            mergeMap(action =>
                this.service.deleteCastLoss(action.id, action.projectId).pipe(
                    map(() => CastLossActions.deleteLossSuccess({ id: action.id })),
                    catchError(error => of(CastLossActions.deleteLossFailure({ error: error.message })))
                )
            )
        )
    );
}
