import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import {
    CastSafetyConstraint,
    CastSafetyConstraintCreateInput,
    CastSafetyConstraintUpdateInput,
} from '../../models/cast/cast-safety-constraint.model';
import { API_CONFIG } from '../../../core/config/api.config';

@Injectable({
    providedIn: 'root',
})

export class CastSafetyConstraintService {
    private readonly apiUrl = API_CONFIG.BASE_URL;

    constructor(private http: HttpClient) {}

    createCastSafetyConstraint(input: CastSafetyConstraintCreateInput): Observable<CastSafetyConstraint> {
        const mutation = `
            mutation CreateCastSafetyConstraint($input: CastSafetyConstraintCreateInput!) {
                createCastSafetyConstraint(input: $input) {
                    id
                    name
                    description
                    violated
                    projectId
                    createdAt
                    updatedAt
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
                    return response.data.createCastSafetyConstraint;
                }),
                catchError(this.handleError),
            );
    }

    updateCastSafetyConstraint(input: CastSafetyConstraintUpdateInput): Observable<CastSafetyConstraint> {
        const mutation = `
            mutation UpdateCastSafetyConstraint($input: CastSafetyConstraintUpdateInput!) {
                updateCastSafetyConstraint(input: $input) {
                    id
                    name
                    description
                    violated
                    projectId
                    createdAt
                    updatedAt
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
                    return response.data.updateCastSafetyConstraint;
                }),
                catchError(this.handleError),
            );
    }

    deleteCastSafetyConstraint(id: number, projectId: number): Observable<CastSafetyConstraint> {
        const mutation = `
            mutation DeleteCastSafetyConstraint($id: Int!, $projectId: Int!) {
                deleteCastSafetyConstraint(id: $id, projectId: $projectId) {
                    id
                    name
                    description
                    violated
                    projectId
                    createdAt
                    updatedAt
                }
            }
        `;

        const variables = { id, projectId };

        return this.http
            .post<any>(this.apiUrl, { query: mutation, variables })
            .pipe(
                map((response) => {
                    if (response.errors) throw new Error(response.errors[0].message);
                    return response.data.deleteCastSafetyConstraint;
                }),
                catchError(this.handleError),
            );
    }

    getCastSafetyConstraintsByProject(projectId: number): Observable<CastSafetyConstraint[]> {
        const query = `
            query GetCastSafetyConstraintsByProject($projectId: Int!) {
                castSafetyConstraintsByProjectId(projectId: $projectId) {
                    id
                    name
                    description
                    violated
                    projectId
                    createdAt
                    updatedAt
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
                    return response.data.castSafetyConstraintsByProjectId;
                }),
                catchError(this.handleError),
            );
    }

    getCastSafetyConstraint(id: number, projectId: number): Observable<CastSafetyConstraint> {
        const query = `
            query GetCastSafetyConstraint($id: Int!, $projectId: Int!) {
                castSafetyConstraint(id: $id, projectId: $projectId) {
                    id
                    name
                    description
                    violated
                    projectId
                    createdAt
                    updatedAt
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
                    return response.data.castSafetyConstraint;
                }),
                catchError(this.handleError),
            );
    }

    getAllCastSafetyConstraints(): Observable<CastSafetyConstraint[]> {
        const query = `
            query GetAllCastSafetyConstraints {
                castSafetyConstraints {
                    id
                    name
                    description
                    violated
                    projectId
                    createdAt
                    updatedAt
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
                    return response.data.castSafetyConstraints;
                }),
                catchError(this.handleError),
            );
    }

    private handleError = (error: any): Observable<never> => {
        let errorMessage = 'An error occurred while processing your request.';

        if (error.error?.errors?.[0]?.message) {
            const backendError = error.error.errors[0].message;
            switch (backendError) {
                case 'NOT_PROJECT_MEMBER':
                    errorMessage = 'You are not a member of this project.';
                    break;
                case 'INSUFFICIENT_PROJECT_PERMISSIONS':
                    errorMessage = 'You do not have permission to perform this action in this project.';
                    break;
                case 'CAST_SAFETY_CONSTRAINT_NOT_FOUND':
                    errorMessage = 'CAST safety constraint not found.';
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