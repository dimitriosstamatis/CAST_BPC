import { createReducer, on } from '@ngrx/store';
import { AuthState, initialState } from './auth.state';
import * as AuthActions from './auth.actions';

export const authReducer = createReducer(
    initialState,

    // Login
    on(AuthActions.login, (state) => ({
        ...state,
        isLoading: true,
        error: null
    })),

    on(AuthActions.loginSuccess, (state, { user }) => ({
        ...state,
        user,
        isAuthenticated: true,
        isLoading: false,
        error: null
    })),

    on(AuthActions.loginFailure, (state, { error }) => ({
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error
    })),

    // Logout
    on(AuthActions.logout, (state) => ({
        ...state,
        isLoading: true
    })),

    on(AuthActions.logoutSuccess, (state) => ({
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null
    })),

    // Check Authentication
    on(AuthActions.checkAuth, (state) => ({
        ...state,
        isLoading: true
    })),

    on(AuthActions.checkAuthSuccess, (state, { user }) => ({
        ...state,
        user,
        isAuthenticated: !!user,
        isLoading: false,
        error: null
    })),

    on(AuthActions.checkAuthFailure, (state, { error }) => ({
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error
    })),
); 