import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of, from } from 'rxjs';
import { map, mergeMap, catchError, tap } from 'rxjs/operators';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { AuthService } from '../services/auth.service';
import * as AuthActions from './auth.actions';
import * as UiActions from '../../ui/store/ui.actions';

@Injectable()
export class AuthEffects {
    login$;
    logout$;
    checkAuth$;
    loginSuccess$;
    logoutSuccess$;
    register$;
    registerSuccess$;

    constructor(
        private actions$: Actions,
        private authService: AuthService,
        private router: Router,
        private store: Store
    ) {
        this.login$ = createEffect(() => this.actions$.pipe(
            ofType(AuthActions.login),
            mergeMap(({ username, password }) =>
                this.authService.login(username, password).pipe(
                    map(user => {
                        this.authService.setCurrentUser(user);
                        return AuthActions.loginSuccess({ user });
                    }),
                    catchError(error => {
                        // Show error toast
                        this.store.dispatch(UiActions.showToast({
                            message: error.message || 'Login failed',
                            severity: 'error'
                        }));
                        return of(AuthActions.loginFailure({ error: error.message }));
                    })
                )
            )
        ));

        this.register$ = createEffect(() => this.actions$.pipe(
            ofType(AuthActions.register),
            mergeMap(({ email, password }) =>
                this.authService.register(email, password).pipe(
                    map(user => {
                        // Show success toast
                        this.store.dispatch(UiActions.showToast({
                            message: 'Registration successful! Please login.',
                            severity: 'success'
                        }));
                        return AuthActions.registerSuccess({ user });
                    }),
                    catchError(error => {
                        // Show error toast
                        this.store.dispatch(UiActions.showToast({
                            message: error.message || 'Registration failed',
                            severity: 'error'
                        }));
                        return of(AuthActions.registerFailure({ error: error.message }));
                    })
                )
            )
        ));

        this.logout$ = createEffect(() => this.actions$.pipe(
            ofType(AuthActions.logout),
            mergeMap(() =>
                this.authService.logout().pipe(
                    map(() => AuthActions.logoutSuccess()),
                    catchError(() => {
                        // Even if backend logout fails, clear local state
                        return of(AuthActions.logoutSuccess());
                    })
                )
            )
        ));

        this.checkAuth$ = createEffect(() => this.actions$.pipe(
            ofType(AuthActions.checkAuth),
            mergeMap(() => {
                const user = this.authService.checkAuth();
                return of(AuthActions.checkAuthSuccess({ user }));
            })
        ));

        // Navigation effects
        this.loginSuccess$ = createEffect(() => this.actions$.pipe(
            ofType(AuthActions.loginSuccess),
            tap(() => {
                this.store.dispatch(UiActions.showToast({
                    message: 'Login successful!',
                    severity: 'success'
                }));
                this.router.navigate(['/step1/system-project']);
            })
        ), { dispatch: false });

        this.registerSuccess$ = createEffect(() => this.actions$.pipe(
            ofType(AuthActions.registerSuccess),
            tap(() => {
                // Navigate to login page after successful registration
                this.router.navigate(['/login']);
            })
        ), { dispatch: false });

        this.logoutSuccess$ = createEffect(() => this.actions$.pipe(
            ofType(AuthActions.logoutSuccess),
            tap(() => {
                this.store.dispatch(UiActions.showToast({
                    message: 'Logged out successfully',
                    severity: 'info'
                }));
                this.router.navigate(['/login']);
            })
        ), { dispatch: false });
    }
} 
