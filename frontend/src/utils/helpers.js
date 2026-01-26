export const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    // Fallback for older browsers
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    
    try {
      document.execCommand('copy');
      document.body.removeChild(textArea);
      return true;
    } catch (fallbackErr) {
      document.body.removeChild(textArea);
      return false;
    }
  }
};

export const downloadFile = (blob, filename) => {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
};

export const formatError = (err) => {
  if (!err) return "Unknown error";

  // Handle { success, data, error } pattern
  if (err.success === false && err.error) {
    return typeof err.error === "string" ? err.error : JSON.stringify(err.error);
  }

  // Handle direct error object with detail/message
  if (err.detail) return err.detail;
  if (err.message) return err.message;

  // Axios / fetch JSON error
  if (err.response?.data) {
    const data = err.response.data;
    
    // Handle { success, data, error } pattern in response data
    if (data.success === false && data.error) {
      return typeof data.error === "string" ? data.error : JSON.stringify(data.error);
    }
    
    if (typeof data === "string") {
      return data;
    }
    if (data.detail) return data.detail;
    if (data.error) return typeof data.error === "string" ? data.error : JSON.stringify(data.error);
    if (data.message) return data.message;
    return JSON.stringify(data);
  }

  // Normal JS Error
  if (err.message) return err.message;

  // Raw object fallback
  if (typeof err === "object") {
    return JSON.stringify(err);
  }

  return String(err);
};
