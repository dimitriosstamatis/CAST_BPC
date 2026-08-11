/**
 * Shared GraphQL response types for API calls.
 */
export interface GraphQlError {
    message: string;
}

export interface GraphQlResponse<T> {
    data?: T;
    errors?: GraphQlError[];
}
