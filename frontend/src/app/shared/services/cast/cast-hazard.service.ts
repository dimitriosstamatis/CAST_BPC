import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { CastHazard, CastHazardCreateInput, CastHazardUpdateInput } from '../../models/cast/cast-hazard.model';
import { API_CONFIG } from '../../../core/config/api.config';

@Injectable({
    providedIn: 'root',
})
export class CastHazardService {
    private readonly apiUrl = API_CONFIG.BASE_URL;

    constructor(private http: HttpClient) {}

    createCastHazard(input: CastHazardCreateInput): Observable<CastHazard> {
        const mutation = `
            mutation CreateCastHazard($input: CastHazardCreateInput!) {
                createCastHazard(input: $input) {
                    id
                    name
                    description
                    projectId
                    createdAt
                    updatedAt
                    losses {
                        id
                        name
                        description
                        projectId
                    }
                    parentId
                    parent { 
                        id 
                        name 
                    }
                    children { 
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
                    return response.data.createCastHazard;
                }),
                catchError(this.handleError),
            );
    }

    updateCastHazard(input: CastHazardUpdateInput): Observable<CastHazard> {
        const mutation = `
            mutation UpdateCastHazard($input: CastHazardUpdateInput!) {
                updateCastHazard(input: $input) {
                    id
                    name
                    description
                    projectId
                    createdAt
                    updatedAt
                    losses {
                        id
                        name
                        description
                        projectId
                    }
                    parentId
                    parent { 
                        id 
                        name 
                    }
                    children { 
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
                    return response.data.updateCastHazard;
                }),
                catchError(this.handleError),
            );
    }

    deleteCastHazard(id: number, projectId: number): Observable<CastHazard> {
        const mutation = `
            mutation DeleteCastHazard($id: Int!, $projectId: Int!) {
                deleteCastHazard(id: $id, projectId: $projectId) {
                    id
                    name
                    description
                    projectId
                    createdAt
                    updatedAt
                    parentId
                    parent { 
                        id 
                        name 
                    }
                    children { 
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
            .post<any>(this.apiUrl, { query: mutation, variables })
            .pipe(
                map((response) => {
                    if (response.errors) throw new Error(response.errors[0].message);
                    return response.data.deleteCastHazard;
                }),
                catchError(this.handleError),
            );
    }

    getCastHazardsByProject(projectId: number): Observable<CastHazard[]> {
        const query = `
            query GetCastHazardsByProject($projectId: Int!) {
                castHazardsByProjectId(projectId: $projectId) {
                    id
                    name
                    description
                    projectId
                    createdAt
                    updatedAt
                    losses {
                        id
                        name
                        description
                        projectId
                    }
                    safetyConstraints {
                        id
                        name
                        violated
                    }
                    parentId
                    parent { 
                        id 
                        name 
                    }
                    children { 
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
                    return response.data.castHazardsByProjectId;
                }),
                catchError(this.handleError),
            );
    }

    getCastHazard(id: number, projectId: number): Observable<CastHazard> {
        const query = `
            query GetCastHazard($id: Int!, $projectId: Int!) {
                castHazard(id: $id, projectId: $projectId) {
                    id
                    name
                    description
                    projectId
                    createdAt
                    updatedAt
                    losses {
                        id
                        name
                        description
                        projectId
                    }
                    parentId
                    parent { 
                        id 
                        name 
                    }
                    children { 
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
                    return response.data.castHazard;
                }),
                catchError(this.handleError),
            );
    }

    getAllCastHazards(): Observable<CastHazard[]> {
        const query = `
            query GetAllCastHazards {
                castHazards {
                    id
                    name
                    description
                    projectId
                    createdAt
                    updatedAt
                    losses {
                        id
                        name
                        description
                        projectId
                    }
                    safetyConstraints {
                        id
                        name
                        violated
                    }
                    parentId
                    parent { 
                        id 
                        name 
                    }
                    children { 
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
                    return response.data.castHazards;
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
                case 'CAST_HAZARD_NOT_FOUND':
                    errorMessage = 'CAST hazard not found.';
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
                case 'CAST_HAZARD_PARENT_SELF':
                    errorMessage = 'A hazard cannot be its own parent.';
                    break;
                case 'CAST_HAZARD_PARENT_CYCLE':
                    errorMessage = 'This would create a cycle in the hazard hierarchy.';
                    break;
                case 'CAST_HAZARD_PARENT_DIFFERENT_PROJECT':
                    errorMessage = 'A parent hazard must belong to the same project.';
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
