import React, { useState, useEffect } from 'react';
import './App.css';
import { apiService } from './services/api';
import { downloadFile } from './utils/helpers';

function App() {
  const [url, setUrl] = useState('');
  const [language, setLanguage] = useState('python');
  const [loading, setLoading] = useState(false);
  const [generatedCode, setGeneratedCode] = useState('');
  const [error, setError] = useState('');
  const [currentStep, setCurrentStep] = useState('idle');
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState([]);
  const [showTester, setShowTester] = useState(false);
  const [testResults, setTestResults] = useState(null);
  const [urlError, setUrlError] = useState('');
  const [copySuccess, setCopySuccess] = useState(false);
  
  // New state for dual input method
  const [selectedFile, setSelectedFile] = useState(null);
  const [inputMethod, setInputMethod] = useState('url'); // 'url' or 'file'
  
  // Existing state for other features
  const [schema, setSchema] = useState(null);
  const [confidenceThreshold, setConfidenceThreshold] = useState(0.5);
  const [openapiFile, setOpenapiFile] = useState(null);
  const [uploadSuccess, setUploadSuccess] = useState(false);

  useEffect(() => {
    fetch('https://autosdk-backend.onrender.com/history').catch(() => {});
    loadHistory();
  }, []);

  const resetState = () => {
    setError('');
    setCurrentStep('idle');
    setGeneratedCode('');
    setSchema(null);
    setUploadSuccess(false);
    setSelectedFile(null);
  };

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      setUrl(''); // Clear URL when file is selected
      setInputMethod('file');
      setError('');
    }
  };

  const handleUrlChange = (value) => {
    setUrl(value);
    if (value.trim()) {
      setSelectedFile(null); // Clear file when URL is entered
      setInputMethod('url');
    }
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setOpenapiFile(file);
    setLoading(true);
    setError('');

    try {
      const result = await apiService.uploadOpenAPI(file);
      setSchema(result.schema);
      setUploadSuccess(true);
      setTimeout(() => setUploadSuccess(false), 3000);
    } catch (err) {
      setError(err.message || 'Failed to upload file');
    } finally {
      setLoading(false);
    }
  };

  const getConfidenceClass = (score) => {
    if (score >= 0.7) return 'high-confidence';
    if (score >= 0.4) return 'medium-confidence';
    return 'low-confidence';
  };

  const filterEndpointsByConfidence = (endpoints) => {
    return endpoints.filter(endpoint => endpoint.confidence_score >= confidenceThreshold);
  };

  const loadHistory = async () => {
    try {
      const historyData = await apiService.getHistory();
      setHistory(historyData);
    } catch (err) {
      setError(err.message || JSON.stringify(err));
    }
  };

  const isValidUrl = (urlString) => {
    try {
      const u = new URL(urlString);
      return u.protocol === 'http:' || u.protocol === 'https:';
    } catch {
      return false;
    }
  };

  const generateSDK = async () => {
    setLoading(true);
    resetState();

    try {
      setCurrentStep('generating');

      let result;

      if (selectedFile) {
        result = await apiService.generateSdkFromFile(selectedFile, language);
      } else {
        result = await apiService.generateSdk(url, language);
      }

      setGeneratedCode(result.code);
      setCurrentStep('completed');

    } catch (err) {
      setError(err.message || JSON.stringify(err));
      setCurrentStep('idle');
    } finally {
      setLoading(false);
    }
  };

  const regenerateSDK = async (generation) => {
    try {
      setLoading(true);
      resetState();
      setCurrentStep('generating');

      const result = await apiService.generateSdk(
        generation.url,
        generation.language
      );

      // Store the generated code instead of auto-downloading
      setGeneratedCode(result.code);
      setSchema(result.schema || null);
      setCurrentStep('completed');
    } catch (err) {
      setError(err.message || JSON.stringify(err));
      setCurrentStep('idle');
    } finally {
      setLoading(false);
    }
  };

  const deleteHistoryItem = async (generationId) => {
    try {
      await apiService.deleteGeneration(generationId);
      // Refresh history after deletion
      loadHistory();
    } catch (err) {
      setError(err.message || 'Failed to delete history item');
    }
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(generatedCode);
      setCopySuccess(true);
      // Reset success message after 2 seconds
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      setError('Failed to copy code to clipboard');
    }
  };

  const handleDownloadFile = () => {
    const extension = language === 'javascript' ? 'js' : 'py';
    const filename = `sdk.${extension}`;
    const blob = new Blob([generatedCode], { type: 'text/plain' });
    downloadFile(blob, filename);
  };

  return (
    <div className="App">
      <div className="main-container">
        <h1>Auto SDK Generator</h1>

        <div className="input-box">
          <div className="input-columns">
            {/* Left side: URL input */}
            <div className="input-column">
              <label className="input-label">API URL</label>
              <input
                type="text"
                placeholder="https://api.example.com"
                value={url}
                onChange={(e) => handleUrlChange(e.target.value)}
                disabled={loading}
                className={inputMethod === 'file' ? 'disabled-input' : ''}
              />
            </div>

            {/* Right side: File input */}
            <div className="input-column">
              <label className="input-label">JSON File</label>
              <div className="file-input-wrapper">
                <input
                  type="file"
                  accept=".json"
                  onChange={handleFileSelect}
                  disabled={loading}
                  className="file-input"
                  id="sdk-file"
                />
                <label htmlFor="sdk-file" className={`file-input-label ${inputMethod === 'url' ? 'disabled' : ''}`}>
                  {selectedFile ? selectedFile.name : 'Choose JSON file'}
                </label>
              </div>
            </div>
          </div>

          {/* Common language selector and generate button */}
          <div className="input-controls">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              disabled={loading}
            >
              <option value="python">Python</option>
              <option value="javascript">JavaScript</option>
            </select>

            <button 
              onClick={generateSDK} 
              disabled={loading || (!url.trim() && !selectedFile)}
              className="btn btn-primary"
            >
              {loading ? (
                <>
                  <div className="spinner"></div>
                  Generating...
                </>
              ) : (
                "Generate SDK"
              )}
            </button>
          </div>
        </div>

        {error && <div className="error">{error}</div>}

        {/* Confidence Score Visualization */}
        {schema && schema.endpoints && schema.endpoints.length > 0 && (
          <div className="confidence-section">
            <h3>Endpoint Confidence Scores</h3>
            <div className="confidence-controls">
              <label>
                Threshold: {confidenceThreshold}
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={confidenceThreshold}
                  onChange={(e) => setConfidenceThreshold(parseFloat(e.target.value))}
                  className="threshold-slider"
                />
              </label>
              <button
                onClick={() => {
                  const filteredEndpoints = filterEndpointsByConfidence(schema.endpoints);
                  if (filteredEndpoints.length === 0) {
                    setError('No endpoints meet the confidence threshold');
                    return;
                  }
                  // Generate SDK with filtered endpoints
                  const filteredSchema = {
                    ...schema,
                    endpoints: filteredEndpoints
                  };
                  // This would need to be implemented in the backend
                  console.log('Generating with filtered endpoints:', filteredSchema);
                }}
                className="btn btn-secondary"
              >
                Generate with Filtered Endpoints ({filterEndpointsByConfidence(schema.endpoints).length}/{schema.endpoints.length})
              </button>
            </div>
            <div className="confidence-list">
              {schema.endpoints.map((endpoint, index) => (
                <div key={index} className={`confidence-item ${getConfidenceClass(endpoint.confidence_score)}`}>
                  <div className="confidence-info">
                    <span className="endpoint-method">{endpoint.method}</span>
                    <span className="endpoint-path">{endpoint.path}</span>
                  </div>
                  <div className="confidence-score">
                    <div className="score-bar">
                      <div 
                        className={`score-fill ${getConfidenceClass(endpoint.confidence_score)}`}
                        style={{ width: `${endpoint.confidence_score * 100}%` }}
                      ></div>
                    </div>
                    <span className="score-text">{endpoint.confidence_score}</span>
                    {endpoint.confidence_score < confidenceThreshold && (
                      <span className="filtered-indicator">Will be filtered</span>
                    )}
                  </div>
                  {endpoint.confidence_reason && (
                    <div className="confidence-reason">
                      {endpoint.confidence_reason}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* API Tester */}
        {schema && (
          <div className="tester-section">
            <div className="tester-header">
              <h3>API Tester</h3>
              <button 
                onClick={() => setShowTester(!showTester)}
                className="btn btn-secondary"
              >
                {showTester ? 'Hide Tester' : 'Show Tester'}
              </button>
            </div>
            {showTester && (
              <div className="tester-content">
                <button 
                  onClick={() => {
                    apiService.testSchema(schema).then(setTestResults).catch(setError);
                  }}
                  className="btn btn-primary"
                  disabled={loading}
                >
                  Test All Endpoints
                </button>
                {testResults && (
                  <div className="test-results">
                    <h4>Test Results</h4>
                    {testResults.results && testResults.results.map((result, index) => (
                      <div key={index} className={`test-result ${result.success ? 'success' : 'error'}`}>
                        <div className="test-info">
                          <span className="test-method">{result.method}</span>
                          <span className="test-path">{result.path}</span>
                          <span className={`test-status ${result.success ? 'success' : 'error'}`}>
                            {result.success ? '✓' : '✗'}
                          </span>
                        </div>
                        <div className="test-details">
                          {result.status_code && (
                            <span className="status-code">{result.status_code}</span>
                          )}
                          {result.response_time && (
                            <span className="response-time">{result.response_time}ms</span>
                          )}
                        </div>
                        {!result.success && result.error && (
                          <div className="test-error">
                            {result.error}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <button 
          onClick={() => setShowHistory(!showHistory)}
          className="btn btn-secondary"
        >
          {showHistory ? "Hide History" : "Show History"}
        </button>

        {showHistory && (
          <div className="history">
            {history.length === 0 ? (
              <p>No history</p>
            ) : (
              history.map((gen) => (
                <div key={gen.id} className="history-item">
                  <div className="history-info">
                    <span className="history-language">{gen.language}</span>
                    <span className="history-url">{gen.url}</span>
                  </div>
                  <div className="history-actions">
                    <button 
                      onClick={() => regenerateSDK(gen)}
                      className="btn btn-secondary"
                    >
                      Regenerate
                    </button>
                    <button 
                      onClick={() => deleteHistoryItem(gen.id)}
                      className="btn btn-danger"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {generatedCode && (
          <div className="generated-code-section">
            <h3>Generated SDK Code</h3>
            <textarea
              readOnly
              value={generatedCode}
              rows={20}
            />
            <div className="button-group">
              <button 
                onClick={handleCopyCode}
                className={`btn ${copySuccess ? 'btn-primary' : 'btn-secondary'}`}
              >
                {copySuccess ? 'Copied!' : 'Copy Code'}
              </button>
              <button 
                onClick={handleDownloadFile}
                className="btn btn-primary"
              >
                Download File
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
