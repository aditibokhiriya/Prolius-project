const BASE_URL = (import.meta as any).env.VITE_API_URL || 'http://127.0.0.1:5001/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
  };
};

// Track if a redirect is already in progress to avoid multiple redirects
let redirecting = false;

const handleResponse = async (response: Response) => {
  if (response.status === 401) {
    // If it's the login endpoint, just throw — don't redirect
    if (response.url.includes('/api/users/login')) {
      const errorData = await response.json().catch(() => ({ message: 'Invalid credentials' }));
      throw new Error(errorData.message || 'Invalid credentials');
    }
    
    // For other endpoints: clear auth and redirect once
    if (!redirecting) {
      redirecting = true;
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Use hash navigation to avoid full page reload blanking the app
      window.location.href = '/login';
    }
    throw new Error('Session expired. Please login again.');
  }
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: 'An unknown error occurred' }));
    throw new Error(errorData.message || 'API Request failed');
  }
  // Reset redirect flag on successful response
  redirecting = false;
  return response.json();
};

export const api = {
  get: async (endpoint: string) => {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  post: async (endpoint: string, body: any, customHeaders?: any) => {
    const isFormData = body instanceof FormData;
    const headers = { ...getAuthHeaders(), ...customHeaders };
    if (isFormData) {
      delete (headers as any)['Content-Type'];
    }

    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method: 'POST',
      headers,
      body: isFormData ? body : JSON.stringify(body),
    });
    return handleResponse(response);
  },

  put: async (endpoint: string, body: any, customHeaders?: any) => {
    const isFormData = body instanceof FormData;
    const headers = { ...getAuthHeaders(), ...customHeaders };
    if (isFormData) {
      delete (headers as any)['Content-Type'];
    }

    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method: 'PUT',
      headers,
      body: isFormData ? body : JSON.stringify(body),
    });
    return handleResponse(response);
  },

  delete: async (endpoint: string) => {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },
  
  download: async (endpoint: string) => {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
    if (!response.ok) {
      throw new Error('Download failed');
    }
    return response.blob();
  },
};
