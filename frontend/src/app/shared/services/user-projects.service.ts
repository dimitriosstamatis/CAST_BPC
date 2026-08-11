import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

// Import models
import { Project } from '../models/project.model';
import { API_CONFIG } from '../../core/config/api.config';

// Define additional interfaces for API responses
interface ProjectWithDetails extends Project {
    system?: any;
    user?: any;
}

export interface UserProject {
    id: number;
    name: string;
    description: string;
    systemId: number;
    role: 'PROJECT_ADMIN' | 'ANALYST' | 'GUEST';
    userRole?: 'PROJECT_ADMIN' | 'ANALYST' | 'GUEST';
    createdAt: Date;
    updatedAt: Date;
}

@Injectable({
    providedIn: 'root'
})
export class UserProjectsService {
    private apiUrl = API_CONFIG.BASE_URL;

    constructor(private http: HttpClient) { }

    /**
     * Get all projects the current user has access to
     * This should query the backend to get projects from user_project table
     */
    getUserAccessibleProjects(): Observable<UserProject[]> {
        // Updated to use the userProjects query that filters by user_project table
        const query = `
            query GetUserProjects {
                userProjects {
                    id
                    name
                    description
                    systemId
                    createdAt
                    updatedAt
                    userRole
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
                return (response.data.userProjects || []).map((project: any) => ({
                    ...project,
                    role: project.userRole || 'GUEST', // Use userRole from backend
                    createdAt: new Date(project.createdAt),
                    updatedAt: new Date(project.updatedAt)
                }));
            }),
            catchError(this.handleError)
        );
    }

    /**
     * Check if user has access to a specific project
     */
    hasProjectAccess(projectId: number): Observable<boolean> {
        return this.getUserAccessibleProjects().pipe(
            map(projects => projects.some(p => p.id === projectId))
        );
    }

    /** 
     * Get project Name by project Id
    */
    getProjectName(projectId: number): Observable<string> {
        return this.getUserAccessibleProjects().pipe(
            map(projects => {
                const project = projects.find(p => p.id === projectId);
                return project ? project.name : '';
            })
        );
    }

    /**
     * Get user's role for a specific project
     */
    getUserProjectRole(projectId: number): Observable<string | null> {
        return this.getUserAccessibleProjects().pipe(
            map(projects => {
                const project = projects.find(p => p.id === projectId);
                return project ? project.role : null;
            })
        );
    }

    private handleError = (error: any): Observable<UserProject[]> => {
        console.error('UserProjectsService Error:', error);
        return of([]); // Return empty array on error
    };
} 