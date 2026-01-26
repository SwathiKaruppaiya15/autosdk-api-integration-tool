import { API_BASE_URL } from '../config/api';

const handleApiError = async (response) => {
  let errorMessage = `Request failed with status ${response.status}`;
  
  try {
    const errorData = await response.json();
    
    // Handle { success, data, error } pattern
    if (errorData.success === false && errorData.error) {
      errorMessage = typeof errorData.error === "string" 
        ? errorData.error 
        : JSON.stringify(errorData.error);
    } else if (errorData.detail) {
      errorMessage = errorData.detail;
    } else if (errorData.message) {
      errorMessage = errorData.message;
    } else if (errorData.error) {
      errorMessage = typeof errorData.error === "string" 
        ? errorData.error 
        : JSON.stringify(errorData.error);
    } else if (errorData.errors) {
      if (Array.isArray(errorData.errors) && errorData.errors[0]) {
        errorMessage = errorData.errors[0];
      } else if (typeof errorData.errors === 'object') {
        const firstField = Object.keys(errorData.errors)[0];
        if (firstField && errorData.errors[firstField]) {
          const fieldError = errorData.errors[firstField];
          errorMessage = Array.isArray(fieldError) 
            ? `${firstField}: ${fieldError[0]}`
            : `${firstField}: ${fieldError}`;
        }
      }
    }
  } catch (parseError) {
    errorMessage = response.statusText || errorMessage;
  }
  
  throw new Error(errorMessage);
};

const handleNetworkError = (error) => {
  // Handle network errors, CORS issues, backend unreachable
  if (error.name === 'TypeError' && error.message.includes('fetch')) {
    throw new Error("Backend unreachable");
  }
  throw error;
};

const handleResponse = async (response) => {
  const data = await response.json();
  
  // Handle { success, data, error } pattern for successful responses
  if (data.success === false && data.error) {
    throw new Error(typeof data.error === "string" ? data.error : JSON.stringify(data.error));
  }
  
  return data;
};

export const apiService = {
  async ingest(url) {
    try {
      const response = await fetch(`${API_BASE_URL}/ingest`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url }),
      });

      if (!response.ok) {
        await handleApiError(response);
      }

      return handleResponse(response);
    } catch (error) {
      handleNetworkError(error);
    }
  },

  async extract(cleanText) {
    try {
      const response = await fetch(`${API_BASE_URL}/extract`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ clean_text: cleanText }),
      });

      if (!response.ok) {
        await handleApiError(response);
      }

      return handleResponse(response);
    } catch (error) {
      handleNetworkError(error);
    }
  },

  async generateSdk(schema, language = 'python', url = null, file = null) {
    try {
      // If file is provided, use FormData for file upload
      if (file) {
        const formData = new FormData();
        formData.append('file', file);
        
        const response = await fetch(`${API_BASE_URL}/generate-sdk`, {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          await handleApiError(response);
        }

        return handleResponse(response);
      }
      
      // If URL is provided, send only URL for URL-based generation
      if (url) {
        const response = await fetch(`${API_BASE_URL}/generate-sdk`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ 
            url: url
          }),
        });

        if (!response.ok) {
          await handleApiError(response);
        }

        return handleResponse(response);
      }
      
      // Otherwise, send schema for schema-based generation
      const response = await fetch(`${API_BASE_URL}/generate-sdk`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          api_schema: schema,
          language: language
        }),
      });

      if (!response.ok) {
        await handleApiError(response);
      }

      return handleResponse(response);
    } catch (error) {
      handleNetworkError(error);
    }
  },

  async downloadSdk(schema, language = 'python') {
    try {
      const response = await fetch(`${API_BASE_URL}/download-sdk`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          api_schema: schema,
          language: language
        }),
      });

      if (!response.ok) {
        await handleApiError(response);
      }

      return response.blob();
    } catch (error) {
      handleNetworkError(error);
    }
  },

  async getHistory(limit = 20) {
    try {
      const response = await fetch(`${API_BASE_URL}/history?limit=${limit}`);
      
      if (!response.ok) {
        await handleApiError(response);
      }

      return handleResponse(response);
    } catch (error) {
      handleNetworkError(error);
    }
  },

  async getGeneration(generationId) {
    try {
      const response = await fetch(`${API_BASE_URL}/history/${generationId}`);
      
      if (!response.ok) {
        await handleApiError(response);
      }

      return handleResponse(response);
    } catch (error) {
      handleNetworkError(error);
    }
  },

  async deleteGeneration(generationId) {
    try {
      const response = await fetch(`${API_BASE_URL}/history/${generationId}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        await handleApiError(response);
      }

      return handleResponse(response);
    } catch (error) {
      handleNetworkError(error);
    }
  },

  async uploadOpenAPI(file) {
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(`${API_BASE_URL}/upload-openapi`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        await handleApiError(response);
      }

      return handleResponse(response);
    } catch (error) {
      handleNetworkError(error);
    }
  },

  async testEndpoint(request) {
    try {
      const response = await fetch(`${API_BASE_URL}/test-endpoint`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        await handleApiError(response);
      }

      return handleResponse(response);
    } catch (error) {
      handleNetworkError(error);
    }
  },

  async testSchema(apiSchema, auth = null) {
    try {
      const response = await fetch(`${API_BASE_URL}/test-schema`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          api_schema: apiSchema,
          auth: auth
        }),
      });

      if (!response.ok) {
        await handleApiError(response);
      }

      return handleResponse(response);
    } catch (error) {
      handleNetworkError(error);
    }
  }
};

