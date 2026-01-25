const API_BASE_URL = 'https://autosdk-backend.onrender.com';

export const apiService = {
  async ingest(url) {
    const response = await fetch(`${API_BASE_URL}/ingest`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ url }),
    });

    if (!response.ok) {
      let errorMessage = `Request failed with status ${response.status}`;
      
      try {
        const errorData = await response.json();
        
        // Handle different error response formats
        if (errorData.detail) {
          errorMessage = errorData.detail;
        } else if (errorData.message) {
          errorMessage = errorData.message;
        } else if (errorData.error) {
          errorMessage = typeof errorData.error === 'string' 
            ? errorData.error 
            : JSON.stringify(errorData.error);
        } else if (errorData.errors) {
          // Handle validation errors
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
        // If JSON parsing fails, use status text
        errorMessage = response.statusText || errorMessage;
      }
      
      throw new Error(errorMessage);
    }

    return response.json();
  },

  async extract(cleanText) {
    const response = await fetch(`${API_BASE_URL}/extract`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ clean_text: cleanText }),
    });

    if (!response.ok) {
      let errorMessage = `Request failed with status ${response.status}`;
      
      try {
        const errorData = await response.json();
        
        // Handle different error response formats
        if (errorData.detail) {
          errorMessage = errorData.detail;
        } else if (errorData.message) {
          errorMessage = errorData.message;
        } else if (errorData.error) {
          errorMessage = typeof errorData.error === 'string' 
            ? errorData.error 
            : JSON.stringify(errorData.error);
        } else if (errorData.errors) {
          // Handle validation errors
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
        // If JSON parsing fails, use status text
        errorMessage = response.statusText || errorMessage;
      }
      
      throw new Error(errorMessage);
    }

    return response.json();
  },

  async generateSdk(schema, language = 'python', url = null) {
    const response = await fetch(`${API_BASE_URL}/generate-sdk`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ 
        api_schema: schema,
        language: language,
        url: url
      }),
    });

    if (!response.ok) {
      let errorMessage = `Request failed with status ${response.status}`;
      
      try {
        const errorData = await response.json();
        
        // Handle different error response formats
        if (errorData.detail) {
          errorMessage = errorData.detail;
        } else if (errorData.message) {
          errorMessage = errorData.message;
        } else if (errorData.error) {
          errorMessage = typeof errorData.error === 'string' 
            ? errorData.error 
            : JSON.stringify(errorData.error);
        } else if (errorData.errors) {
          // Handle validation errors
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
        // If JSON parsing fails, use status text
        errorMessage = response.statusText || errorMessage;
      }
      
      throw new Error(errorMessage);
    }

    return response.json();
  },

  async downloadSdk(schema, language = 'python') {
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
      let errorMessage = `Request failed with status ${response.status}`;
      
      try {
        const errorData = await response.json();
        
        // Handle different error response formats
        if (errorData.detail) {
          errorMessage = errorData.detail;
        } else if (errorData.message) {
          errorMessage = errorData.message;
        } else if (errorData.error) {
          errorMessage = typeof errorData.error === 'string' 
            ? errorData.error 
            : JSON.stringify(errorData.error);
        } else if (errorData.errors) {
          // Handle validation errors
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
        // If JSON parsing fails, use status text
        errorMessage = response.statusText || errorMessage;
      }
      
      throw new Error(errorMessage);
    }

    // Return the blob directly - let the caller handle the download
    return response.blob();
  },

  async getHistory(limit = 20) {
    const response = await fetch(`${API_BASE_URL}/history?limit=${limit}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      let errorMessage = `Request failed with status ${response.status}`;
      
      try {
        const errorData = await response.json();
        if (errorData.detail) {
          errorMessage = errorData.detail;
        } else if (errorData.message) {
          errorMessage = errorData.message;
        }
      } catch (parseError) {
        errorMessage = response.statusText || errorMessage;
      }
      
      throw new Error(errorMessage);
    }

    return response.json();
  },

  async getGeneration(generationId) {
    const response = await fetch(`${API_BASE_URL}/history/${generationId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      let errorMessage = `Request failed with status ${response.status}`;
      
      try {
        const errorData = await response.json();
        if (errorData.detail) {
          errorMessage = errorData.detail;
        } else if (errorData.message) {
          errorMessage = errorData.message;
        }
      } catch (parseError) {
        errorMessage = response.statusText || errorMessage;
      }
      
      throw new Error(errorMessage);
    }

    return response.json();
  },

  async deleteGeneration(generationId) {
    const response = await fetch(`${API_BASE_URL}/history/${generationId}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      let errorMessage = `Request failed with status ${response.status}`;
      
      try {
        const errorData = await response.json();
        if (errorData.detail) {
          errorMessage = errorData.detail;
        } else if (errorData.message) {
          errorMessage = errorData.message;
        }
      } catch (parseError) {
        errorMessage = response.statusText || errorMessage;
      }
      
      throw new Error(errorMessage);
    }

    return response.json();
  },

  async uploadOpenAPI(file) {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${API_BASE_URL}/upload-openapi`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      let errorMessage = `Request failed with status ${response.status}`;
      
      try {
        const errorData = await response.json();
        if (errorData.detail) {
          errorMessage = errorData.detail;
        } else if (errorData.message) {
          errorMessage = errorData.message;
        }
      } catch (parseError) {
        errorMessage = response.statusText || errorMessage;
      }
      
      throw new Error(errorMessage);
    }

    return response.json();
  },

  async testEndpoint(request) {
    const response = await fetch(`${API_BASE_URL}/test-endpoint`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      let errorMessage = `Request failed with status ${response.status}`;
      
      try {
        const errorData = await response.json();
        if (errorData.detail) {
          errorMessage = errorData.detail;
        } else if (errorData.message) {
          errorMessage = errorData.message;
        }
      } catch (parseError) {
        errorMessage = response.statusText || errorMessage;
      }
      
      throw new Error(errorMessage);
    }

    return response.json();
  },

  async testSchema(apiSchema, auth = null) {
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
      let errorMessage = `Request failed with status ${response.status}`;
      
      try {
        const errorData = await response.json();
        if (errorData.detail) {
          errorMessage = errorData.detail;
        } else if (errorData.message) {
          errorMessage = errorData.message;
        }
      } catch (parseError) {
        errorMessage = response.statusText || errorMessage;
      }
      
      throw new Error(errorMessage);
    }

    return response.json();
  }
};

