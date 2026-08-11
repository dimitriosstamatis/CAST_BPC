import { HttpClient } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

import { Injectable } from '@angular/core';
import { API_CONFIG } from '../../../../../core/config/api.config';

export interface CastControlStructureData {
    id: string;
    data: CastControlStructureState; // Object, not string
    projectId: number;
    createdAt: Date;
    updatedAt: Date;
}

export interface CastControlStructureState {
    nodes: any[];
    links: any[];
    deletedNodeIds?: string[];
    deletedLinkIds?: string[];
    showGrid: boolean;
    lastSaved: string;
}

@Injectable({
    providedIn: 'root',
})
export class CastControlStructureBackendService {
    private readonly apiUrl = API_CONFIG.BASE_URL;

    constructor(private http: HttpClient) {}

    /**
     * Create or update CAST control structure for a project.
     */
    createOrUpdate(projectId: number, state: CastControlStructureState): Observable<CastControlStructureData> {
        const mutation = `
      mutation CreateOrUpdateCastControlStructure($input: CastControlStructureCreateInput!) {
        createOrUpdateCastControlStructure(input: $input) {
          id
          data {
            nodes {
              id
              name
              type
              projectId
              x
              y
              width
              height
              processVariables {
                name
                description
                type
                possibleValues
                possibleRanges {
                    min
                    max
                }
              }
              controlAlgorithm
              style {
                fillColor
                borderColor
                borderWidth
                borderRadius
                borderStyle
                textColor
                fontSize
                fontWeight
                fontStyle
              }
              collapsed
              wasUpdated
            }
            links {
              id
              label
              source
              target
              sourcePoint {
                x
                y
                position
                index
              }
              targetPoint {
                x
                y
                position
                index
              }
              type
              route {
                x
                y
              }
              bendPoints {
                x
                y
                index
              }
              wasUpdated
            }
            deletedNodeIds
            deletedLinkIds
            showGrid
            lastSaved
          }
          projectId
          createdAt
          updatedAt
        }
      }
    `;

        // Deep clone state to avoid mutating the original object
        const sanitizedState = JSON.parse(JSON.stringify(state));

        // Sanitize node process variables types (legacy numeric → string enum)
        if (sanitizedState.nodes) {
            sanitizedState.nodes.forEach((node: any) => {
                if (node.processVariables) {
                    node.processVariables.forEach((pv: any) => {
                        if (pv.type === 0) pv.type = 'DISCRETE';
                        if (pv.type === 1) pv.type = 'RANGE';
                    });
                }
            });
        }

        const variables = {
            input: {
                projectId,
                data: sanitizedState,
            },
        };

        return this.http
            .post<any>(this.apiUrl, { query: mutation, variables })
            .pipe(
                map((response) => {
                    if (response.errors) {
                        throw new Error(response.errors[0].message);
                    }
                    const result = response.data.createOrUpdateCastControlStructure;
                    return {
                        ...result,
                        createdAt: new Date(result.createdAt),
                        updatedAt: new Date(result.updatedAt),
                    };
                }),
                catchError(this.handleError),
            );
    }

    /**
     * Get CAST control structure by project ID.
     */
    getByProject(projectId: number): Observable<CastControlStructureData | null> {
        const query = `
      query GetCastControlStructureByProject($projectId: Int!) {
        castControlStructureByProjectId(projectId: $projectId) {
          id
          data {
            nodes {
              id
              name
              type
              projectId
              x
              y
              width
              height
              processVariables {
                name
                description
                type
                possibleValues
                possibleRanges {
                    min
                    max
                }
              }
              controlAlgorithm
              style {
                fillColor
                borderColor
                borderWidth
                borderRadius
                borderStyle
                textColor
                fontSize
                fontWeight
                fontStyle
              }
              collapsed
              wasUpdated
            }
            links {
              id
              label
              source
              target
              sourcePoint {
                x
                y
                position
                index
              }
              targetPoint {
                x
                y
                position
                index
              }
              type
              route {
                x
                y
              }
              bendPoints {
                x
                y
                index
              }
              wasUpdated
            }
            deletedNodeIds
            deletedLinkIds
            showGrid
            lastSaved
          }
          projectId
          createdAt
          updatedAt
        }
      }
    `;

        const variables = { projectId };

        return this.http
            .post<any>(this.apiUrl, { query, variables })
            .pipe(
                map((response) => {
                    if (response.errors) {
                        throw new Error(response.errors[0].message);
                    }
                    const result = response.data.castControlStructureByProjectId;
                    if (!result) return null;

                    // Sanitize legacy numeric types to strings
                    if (result.data && result.data.nodes) {
                        result.data.nodes.forEach((node: any) => {
                            if (node.processVariables) {
                                node.processVariables.forEach((pv: any) => {
                                    if (pv.type === 0) pv.type = 'DISCRETE';
                                    if (pv.type === 1) pv.type = 'RANGE';
                                });
                            }
                        });
                    }

                    return {
                        ...result,
                        createdAt: new Date(result.createdAt),
                        updatedAt: new Date(result.updatedAt),
                    };
                }),
                catchError(this.handleError),
            );
    }

    getSystemComponentsByProject(_projectId: number): Observable<any[]> {
        return of([]);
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
                case 'CAST_CONTROL_STRUCTURE_NOT_FOUND':
                    errorMessage = 'CAST control structure not found.';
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
