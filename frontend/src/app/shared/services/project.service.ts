import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';
import { API_CONFIG } from '../../core/config/api.config';

export interface Project {
    id: number;
    name: string;
    description: string;
    systemId: number;
    createdAt: Date;
    updatedAt: Date;
}

@Injectable({
    providedIn: 'root'
})
export class ProjectService {
    private apiUrl = API_CONFIG.BASE_URL;

    constructor(private http: HttpClient) { }

    createProject(name: string, description: string, systemId: number): Observable<Project> {
        const mutation = `
            mutation CreateProject($input: ProjectCreateInput!) {
                createProject(input: $input) {
                    id
                    name
                    description
                    systemId
                    createdAt
                    updatedAt
                }
            }
        `;

        const variables = {
            input: {
                name,
                description,
                systemId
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
                return response.data.createProject;
            }),
            catchError(this.handleError)
        );
    }

    updateProject(id: number, name: string, description: string, systemId: number): Observable<Project> {
        const mutation = `
            mutation UpdateProject($input: ProjectUpdateInput!) {
                updateProject(input: $input) {
                    id
                    name
                    description
                    systemId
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
                systemId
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
                return response.data.updateProject;
            }),
            catchError(this.handleError)
        );
    }

    deleteProject(id: number): Observable<Project> {
        const mutation = `
            mutation DeleteProject($id: Int!) {
                deleteProject(id: $id) {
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
                return response.data.deleteProject;
            }),
            catchError(this.handleError)
        );
    }

    getAllProjects(): Observable<Project[]> {
        const query = `
            query GetProjects {
                projects {
                    id
                    name
                    description
                    systemId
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
                return response.data.projects || [];
            }),
            catchError(this.handleError)
        );
    }

    getProjectById(id: number): Observable<Project> {
        const query = `
            query GetProject($id: Int!) {
                project(id: $id) {
                    id
                    name
                    description
                    systemId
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
                return response.data.project;
            }),
            catchError(this.handleError)
        );
    }

    getProjectsForSystem(systemId: number): Observable<Project[]> {
        const query = `
            query GetProjectsForSystem($systemId: Int!) {
                projectsForSystem(systemId: $systemId) {
                    id
                    name
                    description
                    systemId
                    createdAt
                    updatedAt
                }
            }
        `;

        const variables = { systemId };

        return this.http.post<any>(this.apiUrl, {
            query,
            variables
        }).pipe(
            map(response => {
                if (response.errors) {
                    throw new Error(response.errors[0].message);
                }
                return response.data.projectsForSystem || [];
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

        console.error('ProjectService Error:', error);
        return throwError(() => new Error(errorMessage));
    };
} 