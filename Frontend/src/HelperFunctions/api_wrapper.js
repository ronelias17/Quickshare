// src/api.js
import { API_URL } from './app_config';

const api = {
  async request(endpoint, options = {}) {
    const url = `${API_URL}${endpoint}`;
    
    // 1. Prepare Headers
    const headers = { ...options.headers };
    
    // Auto-inject Authorization
    const token = localStorage.getItem('token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const config = {
      ...options,
      headers,
    };

    try {
      const response = await fetch(url, config);
      
      if (options.rawResponse) return response;

      // 2. Handle 204 No Content or Empty Responses
      if (response.status === 204) return null;
      
      const contentType = response.headers.get("content-type");
      let data = null;
      
      // Only parse as JSON if the header says so
      if (contentType && contentType.includes("application/json")) {
          data = await response.json();
      } else {
          data = await response.text();
      }

      if (!response.ok) {
        // 3. Handle Unauthorized (401) with Refresh Token
        if (response.status === 401 && !options._isRetry) {
          const refreshToken = localStorage.getItem('refreshToken');
          if (refreshToken) {
            try {
              // Attempt to refresh
              const refreshResponse = await fetch(`${API_URL}/api/Users/refresh`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ refreshToken })
              });

              if (refreshResponse.ok) {
                const refreshData = await refreshResponse.json();
                localStorage.setItem('token', refreshData.token);
                if (refreshData.refreshToken) localStorage.setItem('refreshToken', refreshData.refreshToken);

                // Retry original request
                return await this.request(endpoint, { ...options, _isRetry: true });
              }
            } catch (refreshErr) {
              console.error("[REFRESH ERROR]", refreshErr);
            }
          }
        }

        throw { status: response.status, message: (data && data.error) || data || 'API Request Failed' };
      }

      return data;
    } catch (error) {
      if (error.status) throw error; 
      console.error(`[API ERROR] ${options.method || 'GET'} ${endpoint}:`, error);
      throw { status: 500, message: 'Network error or server unreachable' };
    }
  },

  get(endpoint, options = {}) {
    return this.request(endpoint, { 
        ...options, 
        method: 'GET',
        headers: { 'Content-Type': 'application/json', ...options.headers }
    });
  },

  post(endpoint, body, options = {}) {
    return this.request(endpoint, {
      ...options,
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...options.headers },
      body: JSON.stringify(body),
    });
  },

  put(endpoint, body, options = {}) {
    const isFormData = body instanceof FormData;
    const headers = { ...options.headers };
    
    // CRITICAL: If NOT FormData, set JSON. If IS FormData, let browser handle it.
    if (!isFormData) {
        headers['Content-Type'] = 'application/json';
    }

    return this.request(endpoint, {
      ...options,
      method: 'PUT',
      headers,
      body: isFormData ? body : JSON.stringify(body),
    });
  },

  delete(endpoint, options = {}) {
    return this.request(endpoint, { 
        ...options, 
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', ...options.headers }
    });
  }
};

export default api;
