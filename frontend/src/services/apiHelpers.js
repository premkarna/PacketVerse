/**
 * PacketVerse — API Helper Utilities
 * Shared error-handling wrappers to eliminate duplicated try/catch boilerplate
 * across API service functions.
 */

/**
 * Wraps an async API call with standardized error handling.
 * Extracts meaningful error messages from Axios error responses.
 *
 * @param {Function} requestFn - Async function that performs the axios request.
 * @param {string} context - Label for error messages (e.g. "DNS resolution").
 * @returns {Promise<any>} The response data on success.
 * @throws {Error} A descriptive error on failure.
 */
export async function apiRequest(requestFn, context) {
  try {
    const response = await requestFn();
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(
        error.response.data?.detail || `${context} error: ${error.response.status}`
      );
    }
    if (error.code === 'ECONNABORTED') {
      throw new Error(`${context} request timed out.`);
    }
    if (!error.response) {
      throw new Error(
        'Cannot connect to backend. Make sure the server is running on port 8000.'
      );
    }
    throw new Error(`${context} failed: ${error.message}`);
  }
}
