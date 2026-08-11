import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import {
    CastProximateEvent,
    CastProximateEventCreateInput,
    CastProximateEventUpdateInput,
} from '../../models/cast/cast-proximate-event.model';
import { API_CONFIG } from '../../../core/config/api.config';

@Injectable({
    providedIn: 'root',
})
export class CastProximateEventService {
    private readonly apiUrl = API_CONFIG.BASE_URL;

    constructor(private http: HttpClient) {}

    private readonly eventFields = `
        id
        name
        description
        phase
        order
        type
        projectId
        createdAt
        updatedAt
        violatedConstraints {
            id
            name
            description
            violated
        }
        technicalFailures {
            id
            name
            description
        }
    `;

    createCastProximateEvent(input: CastProximateEventCreateInput): Observable<CastProximateEvent> {
        const mutation = `
            mutation CreateCastProximateEvent($input: CastProximateEventCreateInput!) {
                createCastProximateEvent(input: $input) {
                    ${this.eventFields}
                }
            }
        `;
        return this.http
            .post<any>(this.apiUrl, { query: mutation, variables: { input } })
            .pipe(
                map((response) => {
                    if (response.errors) throw new Error(response.errors[0].message);
                    return response.data.createCastProximateEvent;
                }),
                catchError(this.handleError),
            );
    }

    updateCastProximateEvent(input: CastProximateEventUpdateInput): Observable<CastProximateEvent> {
        const mutation = `
            mutation UpdateCastProximateEvent($input: CastProximateEventUpdateInput!) {
                updateCastProximateEvent(input: $input) {
                    ${this.eventFields}
                }
            }
        `;
        return this.http
            .post<any>(this.apiUrl, { query: mutation, variables: { input } })
            .pipe(
                map((response) => {
                    if (response.errors) throw new Error(response.errors[0].message);
                    return response.data.updateCastProximateEvent;
                }),
                catchError(this.handleError),
            );
    }

    deleteCastProximateEvent(id: number, projectId: number): Observable<CastProximateEvent> {
        const mutation = `
            mutation DeleteCastProximateEvent($id: Int!, $projectId: Int!) {
                deleteCastProximateEvent(id: $id, projectId: $projectId) {
                    id
                    name
                }
            }
        `;
        return this.http
            .post<any>(this.apiUrl, { query: mutation, variables: { id, projectId } })
            .pipe(
                map((response) => {
                    if (response.errors) throw new Error(response.errors[0].message);
                    return response.data.deleteCastProximateEvent;
                }),
                catchError(this.handleError),
            );
    }

    getCastProximateEventsByProject(projectId: number): Observable<CastProximateEvent[]> {
        const query = `
            query GetCastProximateEventsByProject($projectId: Int!) {
                castProximateEventsByProjectId(projectId: $projectId) {
                    ${this.eventFields}
                }
            }
        `;
        return this.http
            .post<any>(this.apiUrl, { query, variables: { projectId } })
            .pipe(
                map((response) => {
                    if (response.errors) throw new Error(response.errors[0].message);
                    return response.data.castProximateEventsByProjectId;
                }),
                catchError(this.handleError),
            );
    }

    getCastProximateEvent(id: number, projectId: number): Observable<CastProximateEvent> {
        const query = `
            query GetCastProximateEvent($id: Int!, $projectId: Int!) {
                castProximateEvent(id: $id, projectId: $projectId) {
                    ${this.eventFields}
                }
            }
        `;
        return this.http
            .post<any>(this.apiUrl, { query, variables: { id, projectId } })
            .pipe(
                map((response) => {
                    if (response.errors) throw new Error(response.errors[0].message);
                    return response.data.castProximateEvent;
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
                case 'PROJECT_NOT_FOUND':
                    errorMessage = 'Project not found.';
                    break;
                case 'UNAUTHORIZED':
                    errorMessage = 'You are not authorized to access this resource.';
                    break;
                default:
                    errorMessage = backendError;
            }
        } else if (error.message) {
            errorMessage = error.message;
        } else if (error.status === 0) {
            errorMessage = 'Unable to connect to server. Please check your internet connection.';
        } else if (error.status >= 500) {
            errorMessage = 'Server error. Please try again later.';
        }
        return throwError(() => new Error(errorMessage));
    };
}