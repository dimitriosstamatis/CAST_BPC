import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, mergeMap, catchError } from 'rxjs/operators';
import { CastProximateEventService } from '../../../../../shared/services/cast/cast-proximate-event.service';
import * as ProximateEventActions from './cast-proximate-event.actions';

@Injectable()
export class CastProximateEventEffects {
    private actions$ = inject(Actions);
    private service = inject(CastProximateEventService);

    loadByProject$ = createEffect(() =>
        this.actions$.pipe(
            ofType(ProximateEventActions.loadProximateEventsByProject),
            mergeMap(action =>
                this.service.getCastProximateEventsByProject(action.projectId).pipe(
                    map(events => ProximateEventActions.loadProximateEventsSuccess({ events })),
                    catchError(error => of(ProximateEventActions.loadProximateEventsFailure({ error })))
                )
            )
        )
    );

    create$ = createEffect(() =>
        this.actions$.pipe(
            ofType(ProximateEventActions.createProximateEvent),
            mergeMap(action =>
                this.service.createCastProximateEvent(action.input).pipe(
                    map(event => ProximateEventActions.createProximateEventSuccess({ event })),
                    catchError(error => of(ProximateEventActions.createProximateEventFailure({ error })))
                )
            )
        )
    );

    update$ = createEffect(() =>
        this.actions$.pipe(
            ofType(ProximateEventActions.updateProximateEvent),
            mergeMap(action =>
                this.service.updateCastProximateEvent(action.input).pipe(
                    map(event => ProximateEventActions.updateProximateEventSuccess({ event })),
                    catchError(error => of(ProximateEventActions.updateProximateEventFailure({ error })))
                )
            )
        )
    );

    delete$ = createEffect(() =>
        this.actions$.pipe(
            ofType(ProximateEventActions.deleteProximateEvent),
            mergeMap(action =>
                this.service.deleteCastProximateEvent(action.id, action.projectId).pipe(
                    map(() => ProximateEventActions.deleteProximateEventSuccess({ id: action.id })),
                    catchError(error => of(ProximateEventActions.deleteProximateEventFailure({ error })))
                )
            )
        )
    );
}