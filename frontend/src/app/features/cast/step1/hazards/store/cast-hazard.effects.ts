import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, mergeMap, catchError, delay } from 'rxjs/operators';
import { CastHazardService } from '../../../../../shared/services/cast/cast-hazard.service';
import * as CastHazardActions from './cast-hazard.actions';

@Injectable()
export class CastHazardEffects {
    private actions$ = inject(Actions);
    private service = inject(CastHazardService);

    loadCastHazards$ = createEffect(() =>
        this.actions$.pipe(
            ofType(CastHazardActions.loadHazards),
            mergeMap(() =>
                this.service.getAllCastHazards().pipe(
                    map(hazards => CastHazardActions.loadHazardsSuccess({ hazards })),
                    catchError(error => of(CastHazardActions.loadHazardsFailure({ error })))
                )
            )
        )
    );

    loadCastHazardsByProject$ = createEffect(() =>
        this.actions$.pipe(
            ofType(CastHazardActions.loadHazardsByProject),
            mergeMap(action =>
                this.service.getCastHazardsByProject(action.projectId).pipe(
                    // Note: STPA effect dispatches loadHazardsSuccess (not a By-Project variant) — mirroring that
                    map(hazards => CastHazardActions.loadHazardsSuccess({ hazards })),
                    catchError(error => of(CastHazardActions.loadHazardsFailure({ error })))
                )
            )
        )
    );

    createCastHazard$ = createEffect(() =>
        this.actions$.pipe(
            ofType(CastHazardActions.createHazard),
            mergeMap(action =>
                this.service.createCastHazard(action.input).pipe(
                    map(hazard => CastHazardActions.createHazardSuccess({ hazard })),
                    catchError(error => of(CastHazardActions.createHazardFailure({ error })))
                )
            )
        )
    );

    updateCastHazard$ = createEffect(() =>
        this.actions$.pipe(
            ofType(CastHazardActions.updateHazard),
            mergeMap(action =>
                this.service.updateCastHazard(action.input).pipe(
                    map(hazard => CastHazardActions.updateHazardSuccess({ hazard })),
                    catchError(error => of(CastHazardActions.updateHazardFailure({ error })))
                )
            )
        )
    );

    deleteCastHazard$ = createEffect(() =>
        this.actions$.pipe(
            ofType(CastHazardActions.deleteHazard),
            mergeMap(action =>
                this.service.deleteCastHazard(action.id, action.projectId).pipe(
                    map(() => CastHazardActions.deleteHazardSuccess({ id: action.id })),
                    catchError(error => of(CastHazardActions.deleteHazardFailure({ error })))
                )
            )
        )
    );

    // --- Orchestration effects (mirror STPA hazard effects) ---

    closeModalOnSuccess$ = createEffect(() =>
        this.actions$.pipe(
            ofType(
                CastHazardActions.createHazardSuccess,
                CastHazardActions.updateHazardSuccess
            ),
            map(() => CastHazardActions.toggleModal({ show: false }))
        )
    );

    createCastHazardSuccess$ = createEffect(() =>
        this.actions$.pipe(
            ofType(CastHazardActions.createHazardSuccess),
            map(() => CastHazardActions.showToast({ message: 'Hazard created successfully' }))
        )
    );

    updateCastHazardSuccess$ = createEffect(() =>
        this.actions$.pipe(
            ofType(CastHazardActions.updateHazardSuccess),
            map(() => CastHazardActions.showToast({ message: 'Hazard updated successfully' }))
        )
    );

    deleteCastHazardSuccess$ = createEffect(() =>
        this.actions$.pipe(
            ofType(CastHazardActions.deleteHazardSuccess),
            map(() => CastHazardActions.showToast({ message: 'Hazard deleted successfully' }))
        )
    );

    castHazardError$ = createEffect(() =>
        this.actions$.pipe(
            ofType(
                CastHazardActions.createHazardFailure,
                CastHazardActions.updateHazardFailure,
                CastHazardActions.deleteHazardFailure,
                CastHazardActions.loadHazardsFailure
            ),
            map(action => {
                const errorMessage = action.error?.message || 'An error occurred';
                return CastHazardActions.showToast({ message: `Error: ${errorMessage}` });
            })
        )
    );

    hideToast$ = createEffect(() =>
        this.actions$.pipe(
            ofType(CastHazardActions.showToast),
            delay(3000),
            map(() => CastHazardActions.hideToast())
        )
    );

    selectCastHazardForDetails$ = createEffect(() =>
        this.actions$.pipe(
            ofType(CastHazardActions.selectHazardForDetails),
            map(action => CastHazardActions.setSelectedHazard({ hazard: action.hazard }))
        )
    );

    selectCastHazardForEdit$ = createEffect(() =>
        this.actions$.pipe(
            ofType(CastHazardActions.selectHazardForEdit),
            mergeMap(action => [
                CastHazardActions.setEditingHazard({ hazard: action.hazard }),
                CastHazardActions.toggleModal({ show: true })
            ])
        )
    );
}
