/**
 * Extracts a user-friendly error message from GraphQL or HTTP error payloads.
 */
export function resolveGraphQlErrorMessage(error: unknown): string {
    const fallbackMessage = 'An error occurred while processing your request.';

    if (typeof error !== 'object' || error === null) {
        return fallbackMessage;
    }

    const candidate = error as {
        error?: { errors?: { message?: string }[]; message?: string };
        message?: string;
        status?: number;
    };

    const backendMessage = candidate.error?.errors?.[0]?.message;
    if (backendMessage) {
        switch (backendMessage) {
            case 'INSUFFICIENT_SYSTEM_PERMISSIONS':
                return 'You do not have permission to perform this action.';
            case 'PROJECT_NOT_FOUND':
                return 'Project not found.';
            case 'INVALID_INPUT':
                return 'Invalid input. Please check your data and try again.';
            case 'UNAUTHORIZED':
                return 'You are not authorized to access this resource.';
            default:
                return backendMessage;
        }
    }

    if (candidate.message) {
        return candidate.message;
    }

    if (candidate.error?.message) {
        return candidate.error.message;
    }

    if (candidate.status === 0) {
        return 'Unable to connect to server. Please check your internet connection.';
    }

    if (typeof candidate.status === 'number' && candidate.status >= 500) {
        return 'Server error. Please try again later.';
    }

    return fallbackMessage;
}
