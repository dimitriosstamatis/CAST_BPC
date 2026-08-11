import { createFeatureSelector, createSelector } from '@ngrx/store';
import { AuthState } from './auth.state';

export const selectAuthState = createFeatureSelector<AuthState>('auth');

export const selectUser = createSelector(
    selectAuthState,
    (state: AuthState) => state.user
);

export const selectIsAuthenticated = createSelector(
    selectAuthState,
    (state: AuthState) => state.isAuthenticated
);

export const selectIsLoading = createSelector(
    selectAuthState,
    (state: AuthState) => state.isLoading
);

export const selectAuthError = createSelector(
    selectAuthState,
    (state: AuthState) => state.error
);

export const selectUserName = createSelector(
    selectUser,
    (user) => user?.email
);

export const selectUserEmail = createSelector(
    selectUser,
    (user) => user?.email
); 