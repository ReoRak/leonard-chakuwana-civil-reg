/**
 * Fetch API wrapper to replace axios
 */

const BASE_URL = '/api/';

// Helper function to check if token is expired
const isTokenExpired = () => {
  const tokenTimestamp = localStorage.getItem('tokenTimestamp');
  if (!tokenTimestamp) return true;
  
  const tokenTime = parseInt(tokenTimestamp, 10);
  const currentTime = Date.now();
  const tokenAgeMinutes = (currentTime - tokenTime) / (1000 * 60);
  
  // Token expires after 10 minutes (as set in SIMPLE_JWT settings)
  return tokenAgeMinutes >= 10;
};

/**
 * Creates a fetch request with the given options
 * @param {string} endpoint - The API endpoint to call
 * @param {Object} options - Fetch options
 * @param {string} token - JWT token for authentication
 * @returns {Promise} - Fetch promise
 */
const fetchInstance = async (endpoint, options = {}, token = null) => {
  const url = endpoint.startsWith('http') ? endpoint : `${BASE_URL}${endpoint}`;
  
  // Check if token is expired before making the request
  if (token && isTokenExpired()) {
    console.warn('Token expired before request, redirecting to login');
    // Clear auth data
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('tokenTimestamp');
    // Redirect to login page
    window.location.href = '/login';
    throw new Error('Authentication token expired. Please login again.');
  }
  
  // Default headers
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };
  
  // Add authorization header if token is provided
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  // Merge options with defaults
  const fetchOptions = {
    ...options,
    headers,
  };
  
  // Handle request body
  if (fetchOptions.body && typeof fetchOptions.body === 'object') {
    fetchOptions.body = JSON.stringify(fetchOptions.body);
  }
  
  try {
    const response = await fetch(url, fetchOptions);
    
    // Check if the response is not ok (status outside 200-299 range)
    if (!response.ok) {
      // Handle 401 Unauthorized specifically
      if (response.status === 401) {
        console.warn('Received 401 Unauthorized, redirecting to login');
        // Clear auth data
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('tokenTimestamp');
        // Redirect to login page
        window.location.href = '/login';
        throw new Error('Authentication failed. Please login again.');
      }
      
      // Try to parse as JSON first, if it fails, get text content
      const errorText = await response.text();
      let errorMessage;
      try {
        const errorData = JSON.parse(errorText);
        console.error('Backend error response:', errorData);
        errorMessage = errorData.message || errorData.detail || `HTTP error! Status: ${response.status}`;
        
        // If there are field-specific errors, include them
        if (errorData.non_field_errors) {
          errorMessage += ` - ${errorData.non_field_errors.join(', ')}`;
        }
        
        // Include field-specific errors
        const fieldErrors = Object.entries(errorData)
          .filter(([key, value]) => key !== 'message' && key !== 'detail' && key !== 'non_field_errors')
          .map(([field, messages]) => `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`)
          .join('; ');
        
        if (fieldErrors) {
          errorMessage += ` - ${fieldErrors}`;
        }
      } catch (parseError) {
        // If response is not JSON (e.g., HTML error page)
        console.error('Received non-JSON response:', errorText.substring(0, 150) + '...');
        errorMessage = `Server returned non-JSON response. Status: ${response.status}`;
      }
      throw new Error(errorMessage);
    }
    
    return response;
  } catch (error) {
    console.error('Fetch error:', error);
    throw error;
  }
};

/**
 * GET request
 * @param {string} endpoint - The API endpoint
 * @param {Object} options - Additional fetch options
 * @param {string} token - JWT token
 * @returns {Promise} - Fetch promise
 */
fetchInstance.get = (endpoint, options = {}, token = null) => {
  return fetchInstance(endpoint, { ...options, method: 'GET' }, token);
};

/**
 * POST request
 * @param {string} endpoint - The API endpoint
 * @param {Object} data - Request body
 * @param {Object} options - Additional fetch options
 * @param {string} token - JWT token
 * @returns {Promise} - Fetch promise
 */
fetchInstance.post = (endpoint, data = {}, options = {}, token = null) => {
  return fetchInstance(endpoint, { 
    ...options, 
    method: 'POST',
    body: data
  }, token);
};

/**
 * PUT request
 * @param {string} endpoint - The API endpoint
 * @param {Object} data - Request body
 * @param {Object} options - Additional fetch options
 * @param {string} token - JWT token
 * @returns {Promise} - Fetch promise
 */
fetchInstance.put = (endpoint, data = {}, options = {}, token = null) => {
  return fetchInstance(endpoint, { 
    ...options, 
    method: 'PUT',
    body: data
  }, token);
};

/**
 * PATCH request
 * @param {string} endpoint - The API endpoint
 * @param {Object} data - Request body
 * @param {Object} options - Additional fetch options
 * @param {string} token - JWT token
 * @returns {Promise} - Fetch promise
 */
fetchInstance.patch = (endpoint, data = {}, options = {}, token = null) => {
  return fetchInstance(endpoint, { 
    ...options, 
    method: 'PATCH',
    body: data
  }, token);
};

/**
 * DELETE request
 * @param {string} endpoint - The API endpoint
 * @param {Object} options - Additional fetch options
 * @param {string} token - JWT token
 * @returns {Promise} - Fetch promise
 */
fetchInstance.delete = (endpoint, options = {}, token = null) => {
  return fetchInstance(endpoint, { ...options, method: 'DELETE' }, token);
};

export default fetchInstance;