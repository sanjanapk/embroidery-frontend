/**
 * Pulls a human-readable string out of a backend error response body.
 * Handles several common shapes so the UI never tries to render a raw
 * object as a React child:
 *
 *   { "message": "..." }
 *   { "error": "..." }
 *   { "error": { "code": "...", "type": "...", "message": "..." } }   <- this API's shape
 *   { "errors": ["...", ...] }
 *   { "errors": [{ "message": "..." }, ...] }
 */
export function extractServerMessage(data) {
    if (!data) return null;
    if (typeof data === 'string') return data;

    if (typeof data.message === 'string') return data.message;
    if (typeof data.error === 'string') return data.error;
    if (data.error && typeof data.error.message === 'string') return data.error.message;

    if (Array.isArray(data.errors) && data.errors.length) {
        const first = data.errors[0];
        if (typeof first === 'string') return first;
        if (first && typeof first.message === 'string') return first.message;
    }

    return null;
}

/**
 * Builds the final message to show the user for a failed axios call:
 * server-provided message first, then a sensible fallback by status code.
 */
export function getErrorMessage(error, { fallbackByStatus = true } = {}) {
    const status = error?.response?.status;
    const serverMessage = extractServerMessage(error?.response?.data);
    if (serverMessage) return serverMessage;

    if (fallbackByStatus) {
        if (status === 401) return 'Your session has expired. Please sign in again.';
        if (status === 403) return "You don't have permission to do that.";
        if (status === 404) return 'The requested resource was not found.';
        if (status >= 500) return 'Something went wrong on the server. Please try again.';
        if (error?.code === 'ERR_NETWORK') return 'Could not reach the server. Check your connection.';
    }

    return (typeof error?.message === 'string' && error.message) || 'An unexpected error occurred.';
}
