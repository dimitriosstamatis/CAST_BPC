import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, switchMap } from 'rxjs/operators';
import { timer } from 'rxjs';
import * as UiActions from './ui.actions';

@Injectable()
export class UiEffects {
    hideToast$;

    constructor(private actions$: Actions) {
        // Auto-hide toast after a duration based on severity
        this.hideToast$ = createEffect(() => this.actions$.pipe(
            ofType(UiActions.showToast),
            switchMap(({ severity }) => {
                const duration = (severity === 'error' || severity === 'info') ? 5000 : 3000;
                return timer(duration).pipe(map(() => UiActions.hideToast()));
            })
        ));
    }
}
