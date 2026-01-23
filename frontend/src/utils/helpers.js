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

  // Axios / fetch JSON error
  if (err.response?.data) {
    if (typeof err.response.data === "string") {
      return err.response.data;
    }
    if (err.response.data.error) {
      return err.response.data.error;
    }
    if (err.response.data.message) {
      return err.response.data.message;
    }
    return JSON.stringify(err.response.data);
  }

  // Normal JS Error
  if (err.message) return err.message;

  // Raw object fallback
  if (typeof err === "object") {
    return JSON.stringify(err);
  }

  return String(err);
};
