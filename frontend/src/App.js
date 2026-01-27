import React, { useState } from 'react';
import './App.css';
import { apiService } from './services/api';
import { downloadFile } from './utils/helpers';

function App() {
  const [url, setUrl] = useState('');
  const [language, setLanguage] = useState('python');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentStep, setCurrentStep] = useState('idle');
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState([]);
  const [showTester, setShowTester] = useState(false);
  const [testResults, setTestResults] = useState(null);
  const [urlError, setUrlError] = useState('');

  React.useEffect(() => {
    fetch('https://autosdk-backend.onrender.com/history')
      .catch(() => {});
  }, []);

  const resetState = () => {
    setError('');
    setCurrentStep('idle');
    setTestResults(null);
  };

  const isStepActive = (step) => {
    return currentStep === step;
  };

  const isStepCompleted = (step) => {
    const stepOrder = ['ingesting', 'extracting', 'generating', 'completed'];
    const currentStepIndex = stepOrder.indexOf(currentStep);
    const stepIndex = stepOrder.indexOf(step);
    return currentStepIndex > stepIndex || currentStep === 'completed';
  };

  const getStepLabel = (step) => {
    const labels = {
      idle: 'Ready to generate SDK',
      ingesting: 'Ingesting API documentation...',
      extracting: 'Extracting API schema...',
      generating: 'Generating SDK code...',
      completed: 'SDK generated successfully'
    };
    return labels[step] || 'Processing...';
  };

  const loadHistory = async () => {
    try {
      const historyData = await apiService.getHistory();
      setHistory(historyData);
    } catch (err) {
      setError(
          typeof err === 'string'
            ? err
            : err?.message
            ? err.message
            : err?.detail
            ? err.detail
            : JSON.stringify(err)
        );

    }
  };

  const regenerateSDK = async (generation) => {
    try {
      setLoading(true);
      resetState();
      setCurrentStep('generating');
      
      let sdkBlob;
      if (generation.url) {
        // Validate the URL before using it
        if (!isValidUrl(generation.url)) {
          throw new Error('Invalid URL in history item');
        }
        // Use URL-based regeneration
        sdkBlob = await apiService.generateSdk(generation.url);
      } else {
        // For history items without URL, we can't regenerate without the original file
        throw new Error('Cannot regenerate: original URL not available');
      }
      
      // Download the SDK as a zip file
      downloadFile(sdkBlob, 'sdk.zip');
      setCurrentStep('completed');
      
    } catch (err) {
      setError(
        typeof err === 'string'
          ? err
          : err?.message
          ? err.message
          : err?.detail
          ? err.detail
          : JSON.stringify(err)
      );

      setCurrentStep('idle');
    } finally {
      setLoading(false);
    }
  };

  const isValidUrl = (urlString) => {
    try {
      const url = new URL(urlString);
      return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
      return false;
    }
  };

  const handleUrlChange = (value) => {
    setUrl(value);
    const trimmedValue = value.trim();
    
    if (!trimmedValue) {
      setUrlError('');
      return;
    }
    
    if (!isValidUrl(trimmedValue)) {
      setUrlError('Please enter a valid URL (e.g., https://api.example.com/docs)');
    } else {
      setUrlError('');
    }
  };

  const generateSDK = async () => {
    const trimmedUrl = url.trim();
    
    if (!trimmedUrl) {
      setError('Please enter a valid API documentation URL');
      return;
    }
    
    if (!isValidUrl(trimmedUrl)) {
      setError('Please enter a valid URL (e.g., https://api.example.com/docs)');
      return;
    }

    setLoading(true);
    resetState();

    try {
      // Use URL-based generation only
      setCurrentStep('generating');
      const sdkBlob = await apiService.generateSdk(trimmedUrl);
      
      // Download the SDK as a zip file
      downloadFile(sdkBlob, 'sdk.zip');
      setCurrentStep('completed');
      
    } catch (err) {
      setError(
          typeof err === 'string'
            ? err
            : err?.message
            ? err.message
            : err?.detail
            ? err.detail
            : JSON.stringify(err)
        );
      setCurrentStep('idle');
    } finally {
      setLoading(false);
    }
  };

  // Load history on component mount
  React.useEffect(() => {
    loadHistory();
  }, []);

  return (
    <div className="App">
      <div className="main-container">
        <header className="header">
          <div className="logo">
            <div className="logo-icon">SDK</div>
            <div className="logo-text">Auto SDK</div>
          </div>
          <div className="tagline">Generate SDKs from API documentation instantly</div>
          <div className="header-actions">
            <button 
              onClick={() => setShowHistory(!showHistory)}
              className="btn btn-secondary"
            >
              {showHistory ? 'Hide History' : 'Show History'}
            </button>
          </div>
        </header>

        <main className="card">
          <div className="card-header">
            <h1 className="card-title">API Documentation</h1>
            <div className="input-options">
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="language-select"
                disabled={loading}
              >
                <option value="python">Python</option>
                <option value="javascript">JavaScript</option>
              </select>
            </div>
          </div>
          
          <div className="input-methods">
            <div className="input-method">
              <h3>URL Input</h3>
              <div className="input-with-button">
                <input
                  type="text"
                  value={url}
                  onChange={(e) => handleUrlChange(e.target.value)}
                  className="url-input"
                  placeholder="https://api.example.com/docs"
                  disabled={loading}
                  onKeyPress={(e) => e.key === 'Enter' && !loading && !urlError && generateSDK()}
                />
                {urlError && (
                  <div className="url-error">
                    {urlError}
                  </div>
                )}
                <button
                  onClick={generateSDK}
                  disabled={loading || !url.trim() || !isValidUrl(url.trim()) || urlError}
                  className="btn btn-primary"
                >
                  {loading ? (
                    <span className="btn-icon">
                      <div className="spinner"></div>
                      Processing...
                    </span>
                  ) : (
                    'Generate SDK'
                  )}
                </button>
              </div>
            </div>
          </div>

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          {loading && (
            <div className="pipeline">
              <div className={`step ${isStepActive('ingesting') ? 'active' : ''} ${isStepCompleted('ingesting') ? 'completed' : ''}`}>
                <div className="step-icon">
                  {isStepCompleted('ingesting') ? '✓' : isStepActive('ingesting') ? <div className="spinner"></div> : '1'}
                </div>
                <div className="step-text">Ingesting</div>
              </div>
              
              <div className={`step ${isStepActive('extracting') ? 'active' : ''} ${isStepCompleted('extracting') ? 'completed' : ''}`}>
                <div className="step-icon">
                  {isStepCompleted('extracting') ? '✓' : isStepActive('extracting') ? <div className="spinner"></div> : '2'}
                </div>
                <div className="step-text">Extracting</div>
              </div>
              
              <div className={`step ${isStepActive('generating') ? 'active' : ''} ${isStepCompleted('generating') ? 'completed' : ''}`}>
                <div className="step-icon">
                  {isStepCompleted('generating') ? '✓' : isStepActive('generating') ? <div className="spinner"></div> : '3'}
                </div>
                <div className="step-text">Generating</div>
              </div>
              
              <div className="loading-text">
                {getStepLabel(currentStep)}
              </div>
            </div>
          )}
        </main>

        {showHistory && (
          <div className="card history-card">
            <div className="card-header">
              <h2 className="card-title">Generation History</h2>
            </div>
            <div className="history-list">
              {history.length === 0 ? (
                <p>No previous generations found</p>
              ) : (
                history.map((generation) => (
                  <div key={generation.id} className="history-item">
                    <div className="history-info">
                      <div className="history-main">
                        <span className="history-language">{generation.language.toUpperCase()}</span>
                        <span className="history-url">{generation.base_url || generation.url || 'No URL'}</span>
                        <span className="history-time">
                          {new Date(generation.timestamp).toLocaleString()}
                        </span>
                      </div>
                      <div className="history-details">
                        {generation.endpoint_count} endpoints • 
                        {generation.has_auth ? ' Auth required' : ' No auth'}
                      </div>
                    </div>
                    <div className="history-actions">
                      <button
                        onClick={() => regenerateSDK(generation)}
                        disabled={loading}
                        className="btn btn-secondary"
                      >
                        Regenerate
                      </button>
                      <button
                        onClick={async () => {
                          try {
                            await apiService.deleteGeneration(generation.id);
                            loadHistory();
                          } catch (err) {
                            setError(err.message || err.detail?.[0]?.msg || JSON.stringify(err));
                          }
                        }}
                        disabled={loading}
                        className="btn btn-danger"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {showTester && testResults && (
          <div className="card tester-card">
            <div className="card-header">
              <h2 className="card-title">API Test Results</h2>
              <button
                onClick={() => setShowTester(false)}
                className="btn btn-secondary"
              >
                Close
              </button>
            </div>
            <div className="test-results">
              <div className="test-summary">
                <p>Base URL: {testResults.base_url}</p>
                <p>Total Endpoints: {testResults.total_endpoints}</p>
              </div>
              {Object.entries(testResults.results).map(([key, endpoint]) => (
                <div key={key} className="test-endpoint">
                  <div className="endpoint-header">
                    <span className="endpoint-method">{endpoint.result.method}</span>
                    <span className="endpoint-path">{endpoint.path}</span>
                    <span className={`endpoint-status ${endpoint.result.success ? 'success' : 'error'}`}>
                      {endpoint.result.success ? `${endpoint.result.status_code}` : 'Error'}
                    </span>
                  </div>
                  <div className="endpoint-details">
                    {endpoint.result.success ? (
                      <div className="response-data">
                        <pre>{JSON.stringify(endpoint.result.data, null, 2)}</pre>
                      </div>
                    ) : (
                      <div className="error-data">
                        <p>{endpoint.result.error.message || endpoint.result.error.detail || JSON.stringify(endpoint.result.error)}</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;

