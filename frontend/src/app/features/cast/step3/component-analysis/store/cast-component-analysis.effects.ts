import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, mergeMap, catchError } from 'rxjs/operators';
import { CastComponentAnalysisService } from '../../../../../shared/services/cast/cast-component-analysis.service';
import * as CastComponentAnalysisActions from './cast-component-analysis.actions';
import * as UiActions from '../../../../ui/store/ui.actions';

@Injectable()
export class CastComponentAnalysisEffects {
    private actions$ = inject(Actions);
    private service = inject(CastComponentAnalysisService);

    loadAnalyses$ = createEffect(() =>
        this.actions$.pipe(
            ofType(CastComponentAnalysisActions.loadAnalyses),
            mergeMap(({ projectId }) =>
                this.service.getByProject(projectId).pipe(
                    map(analyses => CastComponentAnalysisActions.loadAnalysesSuccess({ analyses })),
                    catchError(error =>
                        of(CastComponentAnalysisActions.loadAnalysesFailure({ error: error.message })),
                    ),
                ),
            ),
        ),
    );

    createAnalysis$ = createEffect(() =>
        this.actions$.pipe(
            ofType(CastComponentAnalysisActions.createAnalysis),
            mergeMap(({ input }) =>
                this.service.create(input).pipe(
                    map(analysis => CastComponentAnalysisActions.createAnalysisSuccess({ analysis })),
                    catchError(error =>
                        of(CastComponentAnalysisActions.createAnalysisFailure({ error: error.message })),
                    ),
                ),
            ),
        ),
    );

    updateAnalysis$ = createEffect(() =>
        this.actions$.pipe(
            ofType(CastComponentAnalysisActions.updateAnalysis),
            mergeMap(({ input }) =>
                this.service.update(input).pipe(
                    map(analysis => CastComponentAnalysisActions.updateAnalysisSuccess({ analysis })),
                    catchError(error =>
                        of(CastComponentAnalysisActions.updateAnalysisFailure({ error: error.message })),
                    ),
                ),
            ),
        ),
    );

    deleteAnalysis$ = createEffect(() =>
        this.actions$.pipe(
            ofType(CastComponentAnalysisActions.deleteAnalysis),
            mergeMap(({ id, projectId }) =>
                this.service.delete(id, projectId).pipe(
                    map(() => CastComponentAnalysisActions.deleteAnalysisSuccess({ id })),
                    catchError(error =>
                        of(CastComponentAnalysisActions.deleteAnalysisFailure({ error: error.message })),
                    ),
                ),
            ),
        ),
    );

    saveSuccess$ = createEffect(() =>
        this.actions$.pipe(
            ofType(
                CastComponentAnalysisActions.createAnalysisSuccess,
                CastComponentAnalysisActions.updateAnalysisSuccess,
            ),
            map(() => UiActions.showToast({ message: 'Analysis saved', severity: 'success' })),
        ),
    );

    deleteSuccess$ = createEffect(() =>
        this.actions$.pipe(
            ofType(CastComponentAnalysisActions.deleteAnalysisSuccess),
            map(() => UiActions.showToast({ message: 'Analysis deleted', severity: 'success' })),
        ),
    );

    failure$ = createEffect(() =>
        this.actions$.pipe(
            ofType(
                CastComponentAnalysisActions.loadAnalysesFailure,
                CastComponentAnalysisActions.createAnalysisFailure,
                CastComponentAnalysisActions.updateAnalysisFailure,
                CastComponentAnalysisActions.deleteAnalysisFailure,
            ),
            map(({ error }) => UiActions.showToast({ message: `Error: ${error}`, severity: 'error' })),
        ),
    );
}
