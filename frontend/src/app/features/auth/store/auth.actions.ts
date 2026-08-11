import { createAction, props } from '@ngrx/store';
import { User } from './auth.state';

// Login actions
export const login = createAction(
    '[Auth] Login',
    props<{ username: string; password: string }>()
);

export const loginSuccess = createAction(
    '[Auth] Login Success',
    props<{ user: User }>()
);

export const loginFailure = createAction(
    '[Auth] Login Failure',
    props<{ error: string }>()
);

// Register actions
export const register = createAction(
    '[Auth] Register',
    props<{ email: string; password: string }>()
);

export const registerSuccess = createAction(
    '[Auth] Register Success',
    props<{ user: User }>()
);

export const registerFailure = createAction(
    '[Auth] Register Failure',
    props<{ error: string }>()
);

// Logout actions
export const logout = createAction('[Auth] Logout');

export const logoutSuccess = createAction('[Auth] Logout Success');

// Check Authentication
export const checkAuth = createAction('[Auth] Check Auth');

export const checkAuthSuccess = createAction(
    '[Auth] Check Auth Success',
    props<{ user: User | null }>()
);

export const checkAuthFailure = createAction(
    '[Auth] Check Auth Failure',
    props<{ error: string }>()
);

// Clear error
export const clearAuthError = createAction('[Auth] Clear Error'); 