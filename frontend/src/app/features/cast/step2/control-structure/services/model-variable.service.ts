import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, map, Observable, throwError } from 'rxjs';
import { API_CONFIG } from '../../../../../core/config/api.config';
import { ModelVariableSummary } from '../../../../../shared/models/context-rule.model';

type GraphqlError = { message: string };

type GraphqlResponse<T> = {
    data?: T;
    errors?: GraphqlError[];
};

type ModelVariablesByControlActionResponse = {
    modelVariablesByControlActionId: ModelVariableSummary[];
};

type ApiError = {
    error?: {
        errors?: GraphqlError[];
        message?: string;
    };
    message?: string;
    status?: number;
};

@Injectable({
    providedIn: 'root',
})
export class ModelVariableService {
    private readonly apiUrl = API_CONFIG.BASE_URL;

    constructor(private http: HttpClient) {}

    /**
     * Fetches model variables associated with a control action.
     */
    getModelVariablesByControlAction(controlActionId: number, projectId: number): Observable<ModelVariableSummary[]> {
        const query = `
        query ModelVariablesByControlActionId($controlActionId: Int!, $projectId: Int!) {
            modelVariablesByControlActionId(controlActionId: $controlActionId, projectId: $projectId) {
                id
                name
                type
                possibleValues
                possibleRanges
            }
        }
        `;

        const variables = { controlActionId, projectId };

        return this.http
            .post<GraphqlResponse<ModelVariablesByControlActionResponse>>(this.apiUrl, {
                query,
                variables,
            })
            .pipe(
                map((response) => {
                    if (response.errors && response.errors.length > 0) {
                        throw new Error(response.errors[0].message);
                    }
                    return response.data?.modelVariablesByControlActionId ?? [];
                }),
                catchError(this.handleError),
            );
    }

    /**
     * Maps backend errors to user-friendly messages.
     */
    private handleError = (error: unknown): Observable<never> => {
        const apiError = error as ApiError;
        let errorMessage = 'An error occurred while processing your request.';

        if (apiError.error?.errors?.[0]?.message) {
            errorMessage = apiError.error.errors[0].message;
        } else if (apiError.message) {
            errorMessage = apiError.message;
        } else if (apiError.error?.message) {
            errorMessage = apiError.error.message;
        } else if (apiError.status === 0) {
            errorMessage = 'Unable to connect to server. Please check your internet connection.';
        } else if (apiError.status && apiError.status >= 500) {
            errorMessage = 'Server error. Please try again later.';
        }

        return throwError(() => new Error(errorMessage));
    };
}
