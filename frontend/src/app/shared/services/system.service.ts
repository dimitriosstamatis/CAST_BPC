import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';
import { API_CONFIG } from '../../core/config/api.config';

export interface System {
    id: number;
    name: string;
    description: string;
    systemBoundary: string;
    environmentContext?: string;
    createdAt: Date;
    updatedAt: Date;
}

@Injectable({
    providedIn: 'root'
})
export class SystemService {
    private apiUrl = API_CONFIG.BASE_URL;

    constructor(private http: HttpClient) { }

    createSystem(name: string, description: string, systemBoundary: string, environmentContext?: string): Observable<System> {
        const mutation = `
            mutation CreateSystem($input: SystemCreateInput!) {
                createSystem(input: $input) {
                    id
                    name
                    description
                    systemBoundary
                    environmentContext
                    createdAt
                    updatedAt
                }
            }
        `;

        const variables = {
            input: {
                name,
                description,
                systemBoundary,
                environmentContext: environmentContext || null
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
                return response.data.createSystem;
            }),
            catchError(this.handleError)
        );
    }

    updateSystem(id: number, name: string, description: string, systemBoundary: string, environmentContext?: string): Observable<System> {
        const mutation = `
            mutation UpdateSystem($input: SystemUpdateInput!) {
                updateSystem(input: $input) {
                    id
                    name
                    description
                    systemBoundary
                    environmentContext
                    createdAt
                    updatedAt
                }
            }
        `;

        const variables = {
            input: {
                id,
                name,
                description,
                systemBoundary,
                environmentContext: environmentContext || null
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
                return response.data.updateSystem;
            }),
            catchError(this.handleError)
        );
    }

    deleteSystem(id: number): Observable<System> {
        const mutation = `
            mutation DeleteSystem($id: Int!) {
                deleteSystem(id: $id) {
                    id
                    name
                }
            }
        `;

        const variables = { id };

        return this.http.post<any>(this.apiUrl, {
            query: mutation,
            variables
        }).pipe(
            map(response => {
                if (response.errors) {
                    throw new Error(response.errors[0].message);
                }
                return response.data.deleteSystem;
            }),
            catchError(this.handleError)
        );
    }

    getAllSystems(): Observable<System[]> {
        const query = `
            query GetSystems {
                systems {
                    id
                    name
                    description
                    systemBoundary
                    environmentContext
                    createdAt
                    updatedAt
                }
            }
        `;

        return this.http.post<any>(this.apiUrl, {
            query
        }).pipe(
            map(response => {
                if (response.errors) {
                    throw new Error(response.errors[0].message);
                }
                return response.data.systems || [];
            }),
            catchError(this.handleError)
        );
    }

    getUserSystems(): Observable<System[]> {
        const query = `
            query GetUserSystems {
                userSystems {
                    id
                    name
                    description
                    systemBoundary
                    environmentContext
                    createdAt
                    updatedAt
                }
            }
        `;

        return this.http.post<any>(this.apiUrl, {
            query
        }).pipe(
            map(response => {
                if (response.errors) {
                    throw new Error(response.errors[0].message);
                }
                return response.data.userSystems || [];
            }),
            catchError(this.handleError)
        );
    }

    getSystemById(id: number): Observable<System> {
        const query = `
            query GetSystem($id: Int!) {
                system(id: $id) {
                    id
                    name
                    description
                    systemBoundary
                    environmentContext
                    createdAt
                    updatedAt
                }
            }
        `;

        const variables = { id };

        return this.http.post<any>(this.apiUrl, {
            query,
            variables
        }).pipe(
            map(response => {
                if (response.errors) {
                    throw new Error(response.errors[0].message);
                }
                return response.data.system;
            }),
            catchError(this.handleError)
        );
    }

    private handleError = (error: any): Observable<never> => {
        let errorMessage = 'An error occurred';

        if (error.error?.errors?.[0]?.message) {
            errorMessage = error.error.errors[0].message;
        } else if (error.message) {
            errorMessage = error.message;
        } else if (error.error?.message) {
            errorMessage = error.error.message;
        }

        console.error('SystemService Error:', error);
        return throwError(() => new Error(errorMessage));
    };
} 