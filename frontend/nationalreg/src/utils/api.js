import fetchInstance from './fetchInstance';

/**
 * Utility function for making API calls using fetch
 * @param {string} endpoint - API endpoint to call
 * @param {Object} options - Fetch options
 * @param {string} token - JWT token for authentication
 * @returns {Promise} - Fetch promise
 */
export const apiFetch = async (endpoint, options = {}, token = null) => {
  return fetchInstance(endpoint, options, token);
};
