import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { CastLoss, CastLossCreateInput, CastLossUpdateInput } from '../../models/cast/cast-loss.model';
import { API_CONFIG } from '../../../core/config/api.config';

@Injectable({
    providedIn: 'root',
})
export class CastLossService {
    private readonly apiUrl = API_CONFIG.BASE_URL;

    constructor(private http: HttpClient) {}

    createCastLoss(input: CastLossCreateInput): Observable<CastLoss> {
        const mutation = `
            mutation CreateCastLoss($input: CastLossCreateInput!) {
                createCastLoss(input: $input) {
                    id
                    name
                    description
                    createdAt
                    updatedAt
                    projectId
                    hazards {
                        id
                        name
                        description
                        projectId
                    }
                }
            }
        `;

        const variables = { input };

        return this.http
            .post<any>(this.apiUrl, { query: mutation, variables })
            .pipe(
                map((response) => {
                    if (response.errors) throw new Error(response.errors[0].message);
                    return response.data.createCastLoss;
                }),
                catchError(this.handleError),
            );
    }

    updateCastLoss(input: CastLossUpdateInput): Observable<CastLoss> {
        const mutation = `
            mutation UpdateCastLoss($input: CastLossUpdateInput!) {
                updateCastLoss(input: $input) {
                    id
                    name
                    description
                    createdAt
                    updatedAt
                    projectId
                    hazards {
                        id
                        name
                        description
                        projectId
                    }
                }
            }
        `;

        const variables = { input };

        return this.http
            .post<any>(this.apiUrl, { query: mutation, variables })
            .pipe(
                map((response) => {
                    if (response.errors) throw new Error(response.errors[0].message);
                    return response.data.updateCastLoss;
                }),
                catchError(this.handleError),
            );
    }

    deleteCastLoss(id: number, projectId: number): Observable<CastLoss> {
        const mutation = `
            mutation DeleteCastLoss($id: Int!, $projectId: Int!) {
                deleteCastLoss(id: $id, projectId: $projectId) {
                    id
                    name
                    description
                    createdAt
                    updatedAt
                    projectId
                }
            }
        `;

        const variables = { id, projectId };

        return this.http
            .post<any>(this.apiUrl, { query: mutation, variables })
            .pipe(
                map((response) => {
                    if (response.errors) throw new Error(response.errors[0].message);
                    return response.data.deleteCastLoss;
                }),
                catchError(this.handleError),
            );
    }

    getCastLossesByProject(projectId: number): Observable<CastLoss[]> {
        const query = `
            query GetCastLossesByProject($projectId: Int!) {
                castLossesByProjectId(projectId: $projectId) {
                    id
                    name
                    description
                    createdAt
                    updatedAt
                    projectId
                    hazards {
                        id
                        name
                        description
                        projectId
                    }
                }
            }
        `;

        const variables = { projectId };

        return this.http
            .post<any>(this.apiUrl, { query, variables })
            .pipe(
                map((response) => {
                    if (response.errors) throw new Error(response.errors[0].message);
                    return response.data.castLossesByProjectId;
                }),
                catchError(this.handleError),
            );
    }

    getCastLoss(id: number, projectId: number): Observable<CastLoss> {
        const query = `
            query GetCastLoss($id: Int!, $projectId: Int!) {
                castLoss(id: $id, projectId: $projectId) {
                    id
                    name
                    description
                    createdAt
                    updatedAt
                    projectId
                    hazards {
                        id
                        name
                        description
                        projectId
                    }
                }
            }
        `;

        const variables = { id, projectId };

        return this.http
            .post<any>(this.apiUrl, { query, variables })
            .pipe(
                map((response) => {
                    if (response.errors) throw new Error(response.errors[0].message);
                    return response.data.castLoss;
                }),
                catchError(this.handleError),
            );
    }

    getAllCastLosses(): Observable<CastLoss[]> {
        const query = `
            query GetAllCastLosses {
                castLosses {
                    id
                    name
                    description
                    createdAt
                    updatedAt
                    projectId
                    hazards {
                        id
                        name
                        description
                        projectId
                    }
                }
            }
        `;

        return this.http
            .post<any>(this.apiUrl, { query })
            .pipe(
                map((response) => {
                    if (response.errors) throw new Error(response.errors[0].message);
                    return response.data.castLosses;
                }),
                catchError(this.handleError),
            );
    }

    private handleError = (error: any): Observable<never> => {
        let errorMessage = 'An error occurred while processing your request.';

        if (error.error?.errors?.[0]?.message) {
            const backendError = error.error.errors[0].message;
            switch (backendError) {
                case 'INSUFFICIENT_SYSTEM_PERMISSIONS':
                    errorMessage = 'You do not have permission to perform this action.';
                    break;
                case 'CAST_LOSS_NOT_FOUND':
                    errorMessage = 'CAST loss not found.';
                    break;
                case 'PROJECT_NOT_FOUND':
                    errorMessage = 'Project not found.';
                    break;
                case 'INVALID_INPUT':
                    errorMessage = 'Invalid input. Please check your data and try again.';
                    break;
                case 'UNAUTHORIZED':
                    errorMessage = 'You are not authorized to access this resource.';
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
