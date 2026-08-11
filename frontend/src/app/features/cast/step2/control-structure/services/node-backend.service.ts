import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { API_CONFIG } from '../../../../../app.config';
import { Observable, map, catchError, throwError } from 'rxjs';
import { ExtendedNode } from '../types/control-structure.types';

@Injectable({
  providedIn: 'root'
})
export class NodeBackendService {
  private readonly apiUrl = API_CONFIG.BASE_URL;

  constructor(private http: HttpClient) { }

  saveNodeBatch(projectId: number, nodes: ExtendedNode[]): Observable<void> {
    // delete all nodes for the project
    const mutation = `
    mutation DeleteNodesByProjectId($projectId: Int!) {
      deleteSystemComponentsByProjectId(projectId: $projectId)
    }
    `
    const variables = { projectId }

    return this.http.post<any>(this.apiUrl, {
      query: mutation,
      variables
    }).pipe(
      map(response => {
        if (response.errors) {
          throw new Error(response.errors[0].message)
        }
        return response.data.deleteNodesByProjectId
      }),
      catchError(this.handleError)
    );
  }

    private handleError = (error: any): Observable<never> => {
      let errorMessage = 'An error occurred while processing your request.';
  
      if (error.error?.errors?.[0]?.message) {
        const backendError = error.error.errors[0].message;
        // Convert backend error codes to user-friendly messages
        switch (backendError) {
          case 'INSUFFICIENT_SYSTEM_PERMISSIONS':
            errorMessage = 'You do not have permission to perform this action.';
            break;
          case 'LOSS_NOT_FOUND':
            errorMessage = 'Loss not found.';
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
