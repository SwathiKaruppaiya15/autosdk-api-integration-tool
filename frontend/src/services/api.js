const API_BASE_URL = 'http://127.0.0.1:8000';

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

  async generateSdk(schema) {
    const response = await fetch(`${API_BASE_URL}/generate-sdk`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(schema),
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

  async downloadSdk(schema) {
    const response = await fetch(`${API_BASE_URL}/download-sdk`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(schema),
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
  }
};
