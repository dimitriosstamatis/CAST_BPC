import { Injectable } from '@angular/core';
import { API_CONFIG } from '../../../../../app.config';
import { HttpClient } from '@angular/common/http';
import { catchError, map, Observable, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ControlActionBackendService {
  private readonly apiUrl = API_CONFIG.BASE_URL;

  constructor(private http: HttpClient) { }

  getControlActionsByProject(projectId: number) {
    const query = `
    query GetControlActionsByProject($projectId: Int!) {
      controlActionsByProjectId(projectId: $projectId) {
        id
        name
        description
        sourceId
        targetId
        controlAlgorithm {
          id
        }
        ucaIds
        projectId
        createdAt
        updatedAt
      }
    }
    `

    const variables = { projectId }

    return this.http.post<any>(this.apiUrl, {
      query: query,
      variables
    }).pipe(
      map(response => {
        if (response.errors) {
          throw new Error(response.errors[0].message)
        }
        return response.data.controlActionsByProjectId.map((action: any) => ({
          ...action,
          controlAlgorithmId: action.controlAlgorithm?.id
        }));
      }),
      catchError(this.handleError)
    );
  }

  createControlAction(controlAction: any) {
    const mutation = `
    mutation CreateControlAction($input: ControlActionCreateInput!) {
      createControlAction(input: $input) {
        id
        name
        description
        sourceId
        targetId
        controlAlgorithm {
          id
        }
        projectId
      }
    }
    `

    const variables = {
      input: {
        name: controlAction.name,
        description: controlAction.description || '',
        sourceId: Number(controlAction.sourceId),
        targetId: Number(controlAction.targetId),
        projectId: Number(controlAction.projectId)
      }
    }

    return this.http.post<any>(this.apiUrl, {
      query: mutation,
      variables
    }).pipe(
      map(response => {
        if (response.errors) {
          throw new Error(response.errors[0].message)
        }
        return response.data.createControlAction
      }),
      catchError(this.handleError)
    );
  }

  updateControlAction(id: number, controlAction: any) {
    const mutation = `
    mutation UpdateControlAction($input: ControlActionUpdateInput!) {
      updateControlAction(input: $input) {
        id
        name
        description
        sourceId
        targetId
        controlAlgorithm {
          id
        }
        projectId
      }
    }
    `

    const variables = {
      input: {
        id,
        name: controlAction.name,
        description: controlAction.description,
        sourceId: Number(controlAction.sourceId),
        targetId: Number(controlAction.targetId),
        projectId: Number(controlAction.projectId)
      }
    }

    return this.http.post<any>(this.apiUrl, {
      query: mutation,
      variables
    }).pipe(
      map(response => {
        if (response.errors) {
          throw new Error(response.errors[0].message)
        }
        return response.data.updateControlAction
      }),
      catchError(this.handleError)
    );
  }

  deleteControlAction(id: number, projectId: number) {
    console.log("id: ", id)
    const mutation = `
    mutation DeleteControlAction($id: Int!, $projectId: Int!) {
      deleteControlAction(id: $id, projectId: $projectId) {
        id
      }
    }
    `

    const variables = {
      id: Number(id),
      projectId: Number(projectId)
    }

    return this.http.post<any>(this.apiUrl, {
      query: mutation,
      variables
    }).pipe(
      map(response => {
        if (response.errors) {
          throw new Error(response.errors[0].message)
        }
        return response.data.deleteControlAction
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
