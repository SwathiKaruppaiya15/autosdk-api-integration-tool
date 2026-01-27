import { API_BASE_URL } from '../config/api';

const handleApiError = async (response) => {
  let errorMessage = `Request failed with status ${response.status}`;
  
  try {
    const errorData = await response.json();
    if (errorData.detail) errorMessage = errorData.detail;
    else if (errorData.message) errorMessage = errorData.message;
  } catch {
    errorMessage = response.statusText || errorMessage;
  }
  
  throw new Error(errorMessage);
};

const handleNetworkError = (error) => {
  throw new Error(error.message || "Backend unreachable");
};

const handleResponse = async (response) => {
  const data = await response.json();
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
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });
      if (!response.ok) await handleApiError(response);
      return handleResponse(response);
    } catch (error) {
      handleNetworkError(error);
    }
  },

  async extract(cleanText) {
    try {
      const response = await fetch(`${API_BASE_URL}/extract`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clean_text: cleanText }),
      });
      if (!response.ok) await handleApiError(response);
      return handleResponse(response);
    } catch (error) {
      handleNetworkError(error);
    }
  },

  // --------- MAIN CHANGE IS HERE ---------
  async generateSdk(url, language = 'python') {
    try {
      // Hardcoded template schema
      const templateSchema = {
        openapi: "3.0.0",
        info: {
          title: "Sample API",
          version: "1.0.0"
        },
        paths: {
          "/users": {
            get: {
              summary: "Get users",
              responses: {
                "200": {
                  description: "OK"
                }
              }
            }
          }
        }
      };

      const response = await fetch(`${API_BASE_URL}/generate-sdk`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          api_schema: templateSchema,
          language: language,
          url: url
        }),
      });

      if (!response.ok) await handleApiError(response);

      return await response.json();
    } catch (error) {
      handleNetworkError(error);
    }
  },
  // --------------------------------------

  async downloadSdk(schema, language = 'python') {
    try {
      const response = await fetch(`${API_BASE_URL}/download-sdk`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          api_schema: schema,
          language: language
        }),
      });
      if (!response.ok) await handleApiError(response);
      return response.blob();
    } catch (error) {
      handleNetworkError(error);
    }
  },

  async getHistory(limit = 20) {
    try {
      const response = await fetch(`${API_BASE_URL}/history?limit=${limit}`);
      if (!response.ok) await handleApiError(response);
      return handleResponse(response);
    } catch (error) {
      handleNetworkError(error);
    }
  },

  async getGeneration(generationId) {
    try {
      const response = await fetch(`${API_BASE_URL}/history/${generationId}`);
      if (!response.ok) await handleApiError(response);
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
      if (!response.ok) await handleApiError(response);
      return handleResponse(response);
    } catch (error) {
      handleNetworkError(error);
    }
  },

  async testEndpoint(request) {
    try {
      const response = await fetch(`${API_BASE_URL}/test-endpoint`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
      });
      if (!response.ok) await handleApiError(response);
      return handleResponse(response);
    } catch (error) {
      handleNetworkError(error);
    }
  },

  async testSchema(apiSchema, auth = null) {
    try {
      const response = await fetch(`${API_BASE_URL}/test-schema`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          api_schema: apiSchema,
          auth: auth
        }),
      });
      if (!response.ok) await handleApiError(response);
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

      if (!response.ok) await handleApiError(response);
      return handleResponse(response);
    } catch (error) {
      handleNetworkError(error);
    }
  },

  async generateSdkFromFile(file, language = 'python') {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('language', language);

      const response = await fetch(`${API_BASE_URL}/generate-sdk-file`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) await handleApiError(response);
      return handleResponse(response);
    } catch (error) {
      handleNetworkError(error);
    }
  }
};
