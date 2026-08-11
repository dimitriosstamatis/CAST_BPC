import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError, timer, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { User } from '../store/auth.state';
import { API_CONFIG } from '../../../core/config/api.config';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private readonly apiUrl = API_CONFIG.BASE_URL;
    private tokenRefreshTimer: any;

    constructor(
        private http: HttpClient,
        @Inject(PLATFORM_ID) private platformId: Object
    ) { }

    private isBrowser(): boolean {
        return isPlatformBrowser(this.platformId);
    }

    /**
     * Register user using GraphQL
     */
    register(username: string, password: string): Observable<User> {
        const mutation = `
            mutation Register($input: RegisterInput!) {
                register(input: $input) {
                    id
                    username
                }
            }
        `;

        const variables = {
            input: {
                username,
                password,
                role: "SYSTEM_ADMIN"  // Add SYSTEM_ADMIN role by default
            }
        };

        return this.http.post<any>(this.apiUrl, {
            query: mutation,
            variables
        }).pipe(
            map(response => {
                if (response.errors) {
                    throw new Error(response.errors[0].message);
                }

                const registerData = response.data.register;
                return {
                    id: registerData.id,
                    email: registerData.username, // Map username to email for consistency
                    password: '' // Don't store password
                };
            }),
            catchError(error => {
                let errorMessage = 'Registration failed. Please try again.';

                if (error.error?.errors?.[0]?.message) {
                    const backendError = error.error.errors[0].message;
                    // Convert backend error codes to user-friendly messages
                    switch (backendError) {
                        case 'USERNAME_ALREADY_EXISTS':
                            errorMessage = 'Username already exists. Please choose a different username.';
                            break;
                        case 'EMAIL_ALREADY_EXISTS':
                            errorMessage = 'Email address already registered. Please use a different email or try logging in.';
                            break;
                        case 'WEAK_PASSWORD':
                            errorMessage = 'Password is too weak. Please use a stronger password with at least 8 characters.';
                            break;
                        case 'INVALID_INPUT':
                            errorMessage = 'Invalid input. Please check your information and try again.';
                            break;
                        default:
                            errorMessage = backendError;
                    }
                } else if (error.message) {
                    errorMessage = error.message;
                } else if (error.error?.message) {
                    errorMessage = error.error.message;
                } else if (error.status === 0) {
                    errorMessage = 'Unable to connect to server. Please check your internet connection.';
                } else if (error.status >= 500) {
                    errorMessage = 'Server error. Please try again later.';
                }

                return throwError(() => new Error(errorMessage));
            })
        );
    }

    /**
     * Login user using GraphQL
     */
    login(username: string, password: string): Observable<User> {
        const mutation = `
            mutation Login {
                login(input: {
                    username: "${username}",
                    password: "${password}"
                }) {
                    accessToken
                    refreshToken
                    accessTokenExpiresAt
                    user {
                        id
                        username
                        role
                    }
                }
            }
        `;

        return this.http.post<any>(this.apiUrl, {
            query: mutation
        }).pipe(
            map(response => {
                if (response.errors) {
                    throw new Error(response.errors[0].message);
                }

                const loginData = response.data.login;

                // Store tokens and expiration in localStorage
                if (this.isBrowser()) {
                    localStorage.setItem('accessToken', loginData.accessToken);
                    localStorage.setItem('refreshToken', loginData.refreshToken);
                    localStorage.setItem('accessTokenExpiresAt', loginData.accessTokenExpiresAt);

                    // Store the full response for reference
                    localStorage.setItem('stpa_login_response', JSON.stringify(response));
                }

                // Create user object from the response (with actual user ID if available)
                const user = {
                    id: loginData.user?.id || this.extractUserIdFromToken(loginData.accessToken) || 1,
                    email: loginData.user?.username || username,
                    password: '' // Don't store password
                };

                // Store current user
                this.setCurrentUser(user);

                // Start token refresh timer
                this.startTokenRefreshTimer();

                return user;
            }),
            catchError(this.handleError)
        );
    }

    /**
     * Extract user ID from JWT token payload
     */
    private extractUserIdFromToken(token: string): number | null {
        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            return payload.sub || payload.id || null;
        } catch (error) {
            console.error('Error extracting user ID from token:', error);
            return null;
        }
    }

    /**
     * Refresh tokens using GraphQL
     */
    refreshTokens(): Observable<any> {
        const refreshToken = this.getRefreshToken();
        const user = this.getCurrentUser();

        if (!refreshToken || !user) {
            console.error('No refresh token or user available for refresh');
            return throwError(() => new Error('No refresh token or user available'));
        }

        // Extract user ID from current token if user.id is placeholder
        let userId = user.id;
        if (userId === 1) {
            const accessToken = this.getAccessToken();
            if (accessToken) {
                const extractedId = this.extractUserIdFromToken(accessToken);
                if (extractedId) {
                    userId = extractedId;
                    // Update stored user with correct ID
                    const updatedUser = { ...user, id: userId };
                    this.setCurrentUser(updatedUser);
                }
            }
        }

        const mutation = `
            mutation RefreshTokens($input: RefreshTokenInput!) {
                refreshTokens(input: $input) {
                    accessToken
                    refreshToken
                    accessTokenExpiresAt
                }
            }
        `;

        return this.http.post<any>(this.apiUrl, {
            query: mutation,
            variables: {
                input: {
                    userId: userId,
                    refreshToken: refreshToken
                }
            }
        }).pipe(
            map(response => {
                if (response.errors) {
                    console.error('Refresh token error:', response.errors[0].message);
                    throw new Error(response.errors[0].message);
                }

                const tokenData = response.data.refreshTokens;

                // Update stored tokens
                if (this.isBrowser()) {
                    localStorage.setItem('accessToken', tokenData.accessToken);
                    localStorage.setItem('refreshToken', tokenData.refreshToken);
                    localStorage.setItem('accessTokenExpiresAt', tokenData.accessTokenExpiresAt);
                }

                // Restart token refresh timer
                this.startTokenRefreshTimer();

                console.log('Tokens refreshed successfully');
                return tokenData;
            }),
            catchError(error => {
                console.error('Failed to refresh tokens:', error);
                // If refresh fails, logout user
                this.logout();
                return throwError(() => error);
            })
        );
    }

    /**
     * Manually force a token refresh to update project roles
     * Call this after creating a project or being assigned project roles
     */
    forceRefreshTokens(): Observable<any> {
        console.log('Forcing token refresh to update project roles...');
        return this.refreshTokens().pipe(
            map(tokenData => {
                console.log('Token refreshed successfully with updated project roles');
                return tokenData;
            }),
            catchError(error => {
                console.error('Failed to refresh token:', error);
                return throwError(() => error);
            })
        );
    }

    /**
     * Logout user and call backend logout mutation
     */
    logout(): Observable<any> {
        const mutation = `
            mutation Logout {
                logout
            }
        `;

        // Clear tokens and timer first
        this.clearTokenRefreshTimer();
        this.clearCurrentUser();

        // Call backend logout (but don't fail if it doesn't work)
        return this.http.post<any>(this.apiUrl, {
            query: mutation
        }).pipe(
            catchError(() => of(null)) // Don't fail logout if backend call fails
        );
    }

    /**
     * Start automatic token refresh timer
     */
    private startTokenRefreshTimer(): void {
        this.clearTokenRefreshTimer();

        const expiresAt = this.getAccessTokenExpiresAt();
        if (!expiresAt) {
            console.warn('No token expiration time found, cannot start refresh timer');
            return;
        }

        const expirationTime = new Date(expiresAt).getTime();
        const currentTime = Date.now();
        const timeUntilExpiry = expirationTime - currentTime;

        // If token is already expired or expires very soon, refresh immediately
        if (timeUntilExpiry <= 30000) { // 30 seconds or less
            console.log('Token expires very soon, refreshing immediately');
            this.refreshTokens().subscribe({
                next: () => {
                    console.log('Immediate token refresh successful');
                },
                error: (error) => {
                    console.error('Immediate token refresh failed:', error);
                }
            });
            return;
        }

        // Refresh 2 minutes before expiry (120000ms) for better reliability
        const refreshTime = Math.max(1000, timeUntilExpiry - 120000);

        console.log(`Token refresh scheduled in ${Math.round(refreshTime / 1000)} seconds`);
        console.log(`Token expires at: ${new Date(expirationTime).toISOString()}`);

        this.tokenRefreshTimer = timer(refreshTime).subscribe(() => {
            console.log('Automatic token refresh triggered');
            this.refreshTokens().subscribe({
                next: () => {
                    console.log('Automatic token refresh successful');
                },
                error: (error) => {
                    console.error('Automatic token refresh failed:', error);
                    // Token refresh failed, user will be logged out by the error handler
                }
            });
        });
    }

    /**
     * Clear token refresh timer
     */
    private clearTokenRefreshTimer(): void {
        if (this.tokenRefreshTimer) {
            this.tokenRefreshTimer.unsubscribe();
            this.tokenRefreshTimer = null;
        }
    }

    /**
     * Get current user from storage
     */
    getCurrentUser(): User | null {
        if (!this.isBrowser()) {
            return null;
        }

        try {
            const currentUser = localStorage.getItem('stpa_current_user');
            return currentUser ? JSON.parse(currentUser) : null;
        } catch (error) {
            console.error('Error getting current user:', error);
            return null;
        }
    }

    /**
     * Check if user is authenticated
     */
    checkAuth(): User | null {
        if (!this.isBrowser()) {
            return null;
        }

        try {
            const accessToken = localStorage.getItem('accessToken');
            const currentUser = localStorage.getItem('stpa_current_user');

            if (accessToken && currentUser) {
                const user = JSON.parse(currentUser);

                // Check if token is still valid and restart refresh timer
                const expiresAt = this.getAccessTokenExpiresAt();
                if (expiresAt) {
                    const expirationTime = new Date(expiresAt).getTime();
                    const currentTime = Date.now();

                    if (currentTime < expirationTime) {
                        // Token is still valid, restart refresh timer
                        this.startTokenRefreshTimer();
                        return user;
                    } else {
                        // Token expired, try to refresh
                        this.refreshTokens().subscribe({
                            next: () => {
                                // Token refreshed successfully
                            },
                            error: () => {
                                // Refresh failed, clear everything
                                this.clearCurrentUser();
                            }
                        });
                        return user;
                    }
                }

                return user;
            }
            return null;
        } catch (error) {
            console.error('Error checking authentication:', error);
            return null;
        }
    }

    /**
     * Set current user
     */
    setCurrentUser(user: User): void {
        if (!this.isBrowser()) {
            return;
        }

        localStorage.setItem('stpa_current_user', JSON.stringify(user));
    }

    /**
     * Clear current user and tokens
     */
    clearCurrentUser(): void {
        if (!this.isBrowser()) {
            return;
        }

        // Clear timer first
        this.clearTokenRefreshTimer();

        localStorage.removeItem('stpa_current_user');
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('accessTokenExpiresAt');
        localStorage.removeItem('stpa_login_response');
    }

    /**
     * Get access token
     */
    getAccessToken(): string | null {
        if (!this.isBrowser()) {
            return null;
        }
        return localStorage.getItem('accessToken');
    }

    /**
     * Get refresh token
     */
    getRefreshToken(): string | null {
        if (!this.isBrowser()) {
            return null;
        }
        return localStorage.getItem('refreshToken');
    }

    /**
     * Get access token expiration
     */
    getAccessTokenExpiresAt(): string | null {
        if (!this.isBrowser()) {
            return null;
        }
        return localStorage.getItem('accessTokenExpiresAt');
    }

    /**
     * Handle authentication errors
     */
    private handleError = (error: any) => {
        let errorMessage = 'Authentication failed. Please try again.';

        if (error.error?.errors?.[0]?.message) {
            const backendError = error.error.errors[0].message;
            // Convert backend error codes to user-friendly messages
            switch (backendError) {
                case 'INVALID_CREDENTIALS':
                    errorMessage = 'Invalid username or password. Please check your credentials and try again.';
                    break;
                case 'USER_NOT_FOUND':
                    errorMessage = 'Account not found. Please check your username or create a new account.';
                    break;
                case 'USERNAME_ALREADY_EXISTS':
                    errorMessage = 'Username already exists. Please choose a different username.';
                    break;
                case 'EMAIL_ALREADY_EXISTS':
                    errorMessage = 'Email address already registered. Please use a different email or try logging in.';
                    break;
                case 'WEAK_PASSWORD':
                    errorMessage = 'Password is too weak. Please use a stronger password with at least 8 characters.';
                    break;
                case 'INVALID_INPUT':
                    errorMessage = 'Invalid input. Please check your information and try again.';
                    break;
                case 'ACCOUNT_LOCKED':
                    errorMessage = 'Your account has been temporarily locked. Please try again later.';
                    break;
                case 'TOO_MANY_ATTEMPTS':
                    errorMessage = 'Too many login attempts. Please wait a few minutes before trying again.';
                    break;
                default:
                    errorMessage = backendError;
            }
        } else if (error.message) {
            errorMessage = error.message;
        } else if (error.error?.message) {
            errorMessage = error.error.message;
        } else if (error.status === 0) {
            errorMessage = 'Unable to connect to server. Please check your internet connection.';
        } else if (error.status >= 500) {
            errorMessage = 'Server error. Please try again later.';
        }

        return throwError(() => new Error(errorMessage));
    };
} 