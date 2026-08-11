import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import {
    CastComponentAnalysis,
    CastComponentAnalysisCreateInput,
    CastComponentAnalysisUpdateInput,
} from '../../models/cast/cast-component-analysis.model';
import { API_CONFIG } from '../../../core/config/api.config';

@Injectable({
    providedIn: 'root',
})
export class CastComponentAnalysisService {
    private readonly apiUrl = API_CONFIG.BASE_URL;

    private readonly ANALYSIS = `
        id
        componentId
        status
        contextualFactors
        projectId
        createdAt
        updatedAt
        responsibilities { id name description }
        contributions { title description }
        processModelFlaws { title description }
    `;

    constructor(private http: HttpClient) {}

    create(input: CastComponentAnalysisCreateInput): Observable<CastComponentAnalysis> {
        const mutation = `
            mutation CreateCastComponentAnalysis($input: CastComponentAnalysisCreateInput!) {
                createCastComponentAnalysis(input: $input) {
                    ${this.ANALYSIS}
                }
            }
        `;
        return this.http
            .post<any>(this.apiUrl, { query: mutation, variables: { input } })
            .pipe(
                map((response) => {
                    if (response.errors) throw new Error(response.errors[0].message);
                    return response.data.createCastComponentAnalysis;
                }),
                catchError(this.handleError),
            );
    }

    update(input: CastComponentAnalysisUpdateInput): Observable<CastComponentAnalysis> {
        const mutation = `
            mutation UpdateCastComponentAnalysis($input: CastComponentAnalysisUpdateInput!) {
                updateCastComponentAnalysis(input: $input) {
                    ${this.ANALYSIS}
                }
            }
        `;
        return this.http
            .post<any>(this.apiUrl, { query: mutation, variables: { input } })
            .pipe(
                map((response) => {
                    if (response.errors) throw new Error(response.errors[0].message);
                    return response.data.updateCastComponentAnalysis;
                }),
                catchError(this.handleError),
            );
    }

    delete(id: string, projectId: number): Observable<CastComponentAnalysis> {
        const mutation = `
            mutation DeleteCastComponentAnalysis($id: String!, $projectId: Int!) {
                deleteCastComponentAnalysis(id: $id, projectId: $projectId) {
                    ${this.ANALYSIS}
                }
            }
        `;
        return this.http
            .post<any>(this.apiUrl, { query: mutation, variables: { id, projectId } })
            .pipe(
                map((response) => {
                    if (response.errors) throw new Error(response.errors[0].message);
                    return response.data.deleteCastComponentAnalysis;
                }),
                catchError(this.handleError),
            );
    }

    getByProject(projectId: number): Observable<CastComponentAnalysis[]> {
        const query = `
            query GetCastComponentAnalysesByProject($projectId: Int!) {
                castComponentAnalysesByProjectId(projectId: $projectId) {
                    ${this.ANALYSIS}
                }
            }
        `;
        return this.http
            .post<any>(this.apiUrl, { query, variables: { projectId } })
            .pipe(
                map((response) => {
                    if (response.errors) throw new Error(response.errors[0].message);
                    return response.data.castComponentAnalysesByProjectId;
                }),
                catchError(this.handleError),
            );
    }

    getOne(id: string, projectId: number): Observable<CastComponentAnalysis> {
        const query = `
            query GetCastComponentAnalysis($id: String!, $projectId: Int!) {
                castComponentAnalysis(id: $id, projectId: $projectId) {
                    ${this.ANALYSIS}
                }
            }
        `;
        return this.http
            .post<any>(this.apiUrl, { query, variables: { id, projectId } })
            .pipe(
                map((response) => {
                    if (response.errors) throw new Error(response.errors[0].message);
                    return response.data.castComponentAnalysis;
                }),
                catchError(this.handleError),
            );
    }

    getByProjectAndComponent(projectId: number, componentId: string): Observable<CastComponentAnalysis | null> {
        const query = `
            query GetCastComponentAnalysisByComponent($projectId: Int!, $componentId: String!) {
                castComponentAnalysisByComponent(projectId: $projectId, componentId: $componentId) {
                    ${this.ANALYSIS}
                }
            }
        `;
        return this.http
            .post<any>(this.apiUrl, { query, variables: { projectId, componentId } })
            .pipe(
                map((response) => {
                    if (response.errors) throw new Error(response.errors[0].message);
                    return response.data.castComponentAnalysisByComponent;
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
                case 'CAST_COMPONENT_ANALYSIS_NOT_FOUND':
                    errorMessage = 'Analysis not found.';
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
