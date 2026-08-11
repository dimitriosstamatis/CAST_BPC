import { HttpInterceptorFn, HttpErrorResponse, HttpRequest, HttpHandlerFn, HttpEvent } from '@angular/common/http';
import { inject } from '@angular/core';
import { Observable, throwError, BehaviorSubject, switchMap, catchError, filter, take } from 'rxjs';
import { AuthService } from '../../features/auth/services/auth.service';

let isRefreshing = false;
const refreshTokenSubject: BehaviorSubject<any> = new BehaviorSubject<any>(null);

export const authInterceptor: HttpInterceptorFn = (request: HttpRequest<unknown>, next: HttpHandlerFn): Observable<HttpEvent<unknown>> => {
    const authService = inject(AuthService);

    // Add authorization header if we have an access token
    const accessToken = authService.getAccessToken();
    if (accessToken) {
        request = addTokenToRequest(request, accessToken);
    }

    return next(request).pipe(
        catchError((error: HttpErrorResponse) => {
            // Handle 401 Unauthorized errors
            if (error.status === 401 && accessToken) {
                return handle401Error(request, next, authService);
            }
            return throwError(() => error);
        })
    );
};

function addTokenToRequest(request: HttpRequest<unknown>, token: string): HttpRequest<unknown> {
    return request.clone({
        setHeaders: {
            Authorization: `Bearer ${token}`
        }
    });
}

function handle401Error(request: HttpRequest<unknown>, next: HttpHandlerFn, authService: AuthService): Observable<HttpEvent<unknown>> {
    if (!isRefreshing) {
        isRefreshing = true;
        refreshTokenSubject.next(null);

        const refreshToken = authService.getRefreshToken();
        if (refreshToken) {
            return authService.refreshTokens().pipe(
                switchMap((tokens: any) => {
                    isRefreshing = false;
                    refreshTokenSubject.next(tokens.accessToken);
                    return next(addTokenToRequest(request, tokens.accessToken));
                }),
                catchError((error) => {
                    isRefreshing = false;
                    // Refresh token is invalid, logout user
                    authService.logout();
                    return throwError(() => error);
                })
            );
        } else {
            // No refresh token, logout user
            authService.logout();
            return throwError(() => new Error('No refresh token available'));
        }
    } else {
        // Wait for the refresh to complete
        return refreshTokenSubject.pipe(
            filter(token => token !== null),
            take(1),
            switchMap(token => next(addTokenToRequest(request, token)))
        );
    }
} 