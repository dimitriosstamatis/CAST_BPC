import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, map, Observable, throwError } from 'rxjs';
import { API_CONFIG } from '../../../../../core/config/api.config';
import {
    ContextRule,
    ContextRuleCreateInput,
} from '../../../../../shared/models/context-rule.model';

type GraphqlError = { message: string };

type GraphqlResponse<T> = {
    data?: T;
    errors?: GraphqlError[];
};

type ContextRulesByControlActionResponse = {
    contextRulesByControlActionId: ContextRule[];
};

type CreateContextRuleResponse = {
    createContextRule: ContextRule;
};

type DeleteContextRuleResponse = {
    deleteContextRule: { id: number };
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
export class ContextRuleService {
    private readonly apiUrl = API_CONFIG.BASE_URL;

    constructor(private http: HttpClient) {}

    /**
     * Fetches context rules for a control action and project.
     */
    getContextRulesByControlAction(controlActionId: number, projectId: number): Observable<ContextRule[]> {
        const query = `
        query ContextRulesByControlAction($controlActionId: Int!, $projectId: Int!) {
            contextRulesByControlActionId(controlActionId: $controlActionId, projectId: $projectId) {
                id
                ruleType
                ucaType
                signature
                controlActionId
                unsafeControlActionId
                safeContextId
                conditions {
                    id
                    value
                    modelVariableId
                    modelVariable {
                        id
                        name
                        type
                        possibleValues
                        possibleRanges
                    }
                }
                projectId
                createdAt
                updatedAt
            }
        }
        `;

        const variables = { controlActionId, projectId };

        return this.http
            .post<GraphqlResponse<ContextRulesByControlActionResponse>>(this.apiUrl, {
                query,
                variables,
            })
            .pipe(
                map((response) => {
                    if (response.errors && response.errors.length > 0) {
                        throw new Error(response.errors[0].message);
                    }
                    const rules = response.data?.contextRulesByControlActionId ?? [];
                    return rules.map((rule) => this.mapRule(rule));
                }),
                catchError(this.handleError),
            );
    }

    /**
     * Creates a new context rule and returns the saved entity.
     */
    createContextRule(input: ContextRuleCreateInput): Observable<ContextRule> {
        const mutation = `
        mutation CreateContextRule($input: ContextRuleCreateInput!) {
            createContextRule(input: $input) {
                id
                ruleType
                ucaType
                signature
                controlActionId
                unsafeControlActionId
                safeContextId
                conditions {
                    id
                    value
                    modelVariableId
                    modelVariable {
                        id
                        name
                        type
                        possibleValues
                        possibleRanges
                    }
                }
                projectId
                createdAt
                updatedAt
            }
        }
        `;

        const variables = { input };

        return this.http
            .post<GraphqlResponse<CreateContextRuleResponse>>(this.apiUrl, {
                query: mutation,
                variables,
            })
            .pipe(
                map((response) => {
                    if (response.errors && response.errors.length > 0) {
                        throw new Error(response.errors[0].message);
                    }
                    if (!response.data?.createContextRule) {
                        throw new Error('Failed to create context rule.');
                    }
                    return this.mapRule(response.data.createContextRule);
                }),
                catchError(this.handleError),
            );
    }

    /**
     * Deletes a context rule by ID.
     */
    deleteContextRule(id: number, projectId: number): Observable<number> {
        const mutation = `
        mutation DeleteContextRule($id: Int!, $projectId: Int!) {
            deleteContextRule(id: $id, projectId: $projectId) {
                id
            }
        }
        `;

        const variables = { id, projectId };

        return this.http
            .post<GraphqlResponse<DeleteContextRuleResponse>>(this.apiUrl, {
                query: mutation,
                variables,
            })
            .pipe(
                map((response) => {
                    if (response.errors && response.errors.length > 0) {
                        throw new Error(response.errors[0].message);
                    }
                    if (!response.data?.deleteContextRule) {
                        throw new Error('Failed to delete context rule.');
                    }
                    return response.data.deleteContextRule.id;
                }),
                catchError(this.handleError),
            );
    }

    /**
     * Normalizes date fields returned by GraphQL.
     */
    private mapRule(rule: ContextRule): ContextRule {
        return {
            ...rule,
            createdAt: new Date(rule.createdAt),
            updatedAt: new Date(rule.updatedAt),
        };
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
