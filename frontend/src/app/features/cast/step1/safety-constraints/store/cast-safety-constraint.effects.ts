import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, mergeMap, catchError, delay } from 'rxjs/operators';
import { CastSafetyConstraintService } from '../../../../../shared/services/cast/cast-safety-constraint.service';
import * as CastSafetyConstraintActions from './cast-safety-constraint.actions';

@Injectable()
export class CastSafetyConstraintEffects {
    private actions$ = inject(Actions);
    private service = inject(CastSafetyConstraintService);

    loadCastSafetyConstraints$ = createEffect(() =>
        this.actions$.pipe(
            ofType(CastSafetyConstraintActions.loadSafetyConstraints),
            mergeMap(() =>
                this.service.getAllCastSafetyConstraints().pipe(
                    map(safetyConstraints => CastSafetyConstraintActions.loadSafetyConstraintsSuccess({ safetyConstraints })),
                    catchError(error => of(CastSafetyConstraintActions.loadSafetyConstraintsFailure({ error })))
                )
            )
        )
    );

    loadCastSafetyConstraintsByProject$ = createEffect(() =>
        this.actions$.pipe(
            ofType(CastSafetyConstraintActions.loadSafetyConstraintsByProject),
            mergeMap(action =>
                this.service.getCastSafetyConstraintsByProject(action.projectId).pipe(
                    map(safetyConstraints => CastSafetyConstraintActions.loadSafetyConstraintsSuccess({ safetyConstraints })),
                    catchError(error => of(CastSafetyConstraintActions.loadSafetyConstraintsFailure({ error })))
                )
            )
        )
    );

    createCastSafetyConstraint$ = createEffect(() =>
        this.actions$.pipe(
            ofType(CastSafetyConstraintActions.createSafetyConstraint),
            mergeMap(action =>
                this.service.createCastSafetyConstraint(action.input).pipe(
                    map(safetyConstraint => CastSafetyConstraintActions.createSafetyConstraintSuccess({ safetyConstraint })),
                    catchError(error => of(CastSafetyConstraintActions.createSafetyConstraintFailure({ error })))
                )
            )
        )
    );

    updateCastSafetyConstraint$ = createEffect(() =>
        this.actions$.pipe(
            ofType(CastSafetyConstraintActions.updateSafetyConstraint),
            mergeMap(action =>
                this.service.updateCastSafetyConstraint(action.input).pipe(
                    map(safetyConstraint => CastSafetyConstraintActions.updateSafetyConstraintSuccess({ safetyConstraint })),
                    catchError(error => of(CastSafetyConstraintActions.updateSafetyConstraintFailure({ error })))
                )
            )
        )
    );

    deleteCastSafetyConstraint$ = createEffect(() =>
        this.actions$.pipe(
            ofType(CastSafetyConstraintActions.deleteSafetyConstraint),
            mergeMap(action =>
                this.service.deleteCastSafetyConstraint(action.id, action.projectId).pipe(
                    map(() => CastSafetyConstraintActions.deleteSafetyConstraintSuccess({ id: action.id })),
                    catchError(error => of(CastSafetyConstraintActions.deleteSafetyConstraintFailure({ error })))
                )
            )
        )
    );

    // --- Orchestration effects ---

    closeModalOnSuccess$ = createEffect(() =>
        this.actions$.pipe(
            ofType(
                CastSafetyConstraintActions.createSafetyConstraintSuccess,
                CastSafetyConstraintActions.updateSafetyConstraintSuccess
            ),
            map(() => CastSafetyConstraintActions.toggleModal({ show: false }))
        )
    );

    createSuccess$ = createEffect(() =>
        this.actions$.pipe(
            ofType(CastSafetyConstraintActions.createSafetyConstraintSuccess),
            map(() => CastSafetyConstraintActions.showToast({ message: 'Safety constraint created successfully' }))
        )
    );

    updateSuccess$ = createEffect(() =>
        this.actions$.pipe(
            ofType(CastSafetyConstraintActions.updateSafetyConstraintSuccess),
            map(() => CastSafetyConstraintActions.showToast({ message: 'Safety constraint updated successfully' }))
        )
    );

    deleteSuccess$ = createEffect(() =>
        this.actions$.pipe(
            ofType(CastSafetyConstraintActions.deleteSafetyConstraintSuccess),
            map(() => CastSafetyConstraintActions.showToast({ message: 'Safety constraint deleted successfully' }))
        )
    );

    error$ = createEffect(() =>
        this.actions$.pipe(
            ofType(
                CastSafetyConstraintActions.createSafetyConstraintFailure,
                CastSafetyConstraintActions.updateSafetyConstraintFailure,
                CastSafetyConstraintActions.deleteSafetyConstraintFailure,
                CastSafetyConstraintActions.loadSafetyConstraintsFailure
            ),
            map(action => {
                const errorMessage = action.error?.message || 'An error occurred';
                return CastSafetyConstraintActions.showToast({ message: `Error: ${errorMessage}` });
            })
        )
    );

    hideToast$ = createEffect(() =>
        this.actions$.pipe(
            ofType(CastSafetyConstraintActions.showToast),
            delay(3000),
            map(() => CastSafetyConstraintActions.hideToast())
        )
    );

    selectForDetails$ = createEffect(() =>
        this.actions$.pipe(
            ofType(CastSafetyConstraintActions.selectSafetyConstraintForDetails),
            map(action => CastSafetyConstraintActions.setSelectedSafetyConstraint({ safetyConstraint: action.safetyConstraint }))
        )
    );

    selectForEdit$ = createEffect(() =>
        this.actions$.pipe(
            ofType(CastSafetyConstraintActions.selectSafetyConstraintForEdit),
            mergeMap(action => [
                CastSafetyConstraintActions.setEditingSafetyConstraint({ safetyConstraint: action.safetyConstraint }),
                CastSafetyConstraintActions.toggleModal({ show: true })
            ])
        )
    );
}