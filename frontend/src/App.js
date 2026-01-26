import React, { useState } from 'react';
import './App.css';
import { apiService } from './services/api';
import { copyToClipboard, downloadFile, formatError } from './utils/helpers';

function App() {
  const [url, setUrl] = useState('');
  const [language, setLanguage] = useState('python');
  const [loading, setLoading] = useState(false);
  const [generatedCode, setGeneratedCode] = useState('');
  const [lastSchema, setLastSchema] = useState(null);
  const [lastGenerationId, setLastGenerationId] = useState(null);
  const [error, setError] = useState('');
  const [currentStep, setCurrentStep] = useState('idle');
  const [copySuccess, setCopySuccess] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState([]);
  const [showTester, setShowTester] = useState(false);
  const [testResults, setTestResults] = useState(null);
  const [confidenceThreshold, setConfidenceThreshold] = useState(0.5);
  const [openapiFile, setOpenapiFile] = useState(null);

  React.useEffect(() => {
    fetch('https://autosdk-backend.onrender.com/history')
      .catch(() => {});
  }, []);

  const resetState = () => {
    setError('');
    setGeneratedCode('');
    setLastSchema(null);
    setLastGenerationId(null);
    setCurrentStep('idle');
    setCopySuccess(false);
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

  const getConfidenceClass = (score) => {
    if (score >= 0.7) return 'high-confidence';
    if (score >= 0.4) return 'medium-confidence';
    return 'low-confidence';
  };

  const loadHistory = async () => {
    try {
      const historyData = await apiService.getHistory();
      setHistory(historyData);
    } catch (err) {
      setError(formatError(err));
    }
  };

  const regenerateSDK = async (generation) => {
    try {
      setLoading(true);
      resetState();
      setCurrentStep('generating');
      
      const generateData = await apiService.generateSdk(
        generation.api_schema, 
        generation.language, 
        generation.url
      );
      
      setGeneratedCode(generateData.code || '');
      setLastSchema(generation.api_schema);
      setLastGenerationId(generateData.id);
      setLanguage(generation.language);
      setCurrentStep('completed');
      
      // Reload history to get latest
      loadHistory();
      
    } catch (err) {
      setError(formatError(err));
      setCurrentStep('idle');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAPIUpload = async () => {
    if (!openapiFile) {
      setError('Please select an OpenAPI file');
      return;
    }

    setLoading(true);
    resetState();
    setCurrentStep('extracting');

    try {
      const openapiData = await apiService.uploadOpenAPI(openapiFile);
      const schema = openapiData.schema;
      
      setCurrentStep('generating');
      const generateData = await apiService.generateSdk(schema, language);
      
      setGeneratedCode(generateData.code || '');
      setLastSchema(schema);
      setLastGenerationId(generateData.id);
      setCurrentStep('completed');
      
      // Reload history
      loadHistory();
      
    } catch (err) {
      setError(formatError(err));
      setCurrentStep('idle');
    } finally {
      setLoading(false);
    }
  };

  const testAPI = async () => {
    if (!lastSchema) {
      setError('Please generate an SDK first before testing');
      return;
    }

    try {
      setLoading(true);
      const results = await apiService.testSchema(lastSchema);
      setTestResults(results);
      setShowTester(true);
    } catch (err) {
      setError(formatError(err));
    } finally {
      setLoading(false);
    }
  };

  const generateSDK = async () => {
    if (!url.trim() && !openapiFile) {
      setError('Please enter a valid API documentation URL or upload OpenAPI file');
      return;
    }

    setLoading(true);
    resetState();

    try {
      let schema;
      
      if (openapiFile) {
        // Use OpenAPI file
        setCurrentStep('extracting');
        const openapiData = await apiService.uploadOpenAPI(openapiFile);
        schema = openapiData.schema;
      } else {
        // Use URL scraping
        // Step 1: Ingest
        setCurrentStep('ingesting');
        const ingestData = await apiService.ingest(url.trim());
        
        if (!ingestData.text) {
          throw new Error('No content could be extracted from the provided URL');
        }

        // Step 2: Extract
        setCurrentStep('extracting');
        const extractData = await apiService.extract(ingestData.text);
        schema = extractData;
      }

      // Step 3: Generate
      setCurrentStep('generating');
      const generateData = await apiService.generateSdk(schema, language, url);
      
      setGeneratedCode(generateData.code || '');
      setLastSchema(schema);
      setLastGenerationId(generateData.id);
      setCurrentStep('completed');
      
      // Reload history
      loadHistory();

    } catch (err) {
      setError(formatError(err));
      setCurrentStep('idle');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCode = async () => {
    try {
      await copyToClipboard(generatedCode);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      setError('Failed to copy code to clipboard');
    }
  };

  const downloadSDK = async () => {
    if (!lastSchema) {
      setError('Please generate an SDK first before downloading');
      return;
    }

    try {
      const blob = await apiService.downloadSdk(lastSchema, language);
      downloadFile(blob, `sdk_${language}_package.zip`);
    } catch (err) {
      setError(formatError(err));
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
            {lastSchema && (
              <button 
                onClick={testAPI}
                disabled={loading}
                className="btn btn-secondary"
              >
                Test API
              </button>
            )}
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
                  id="url-input"
                  type="text"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="url-input"
                  placeholder="https://api.example.com/docs"
                  disabled={loading}
                  onKeyPress={(e) => e.key === 'Enter' && !loading && generateSDK()}
                />
                <button
                  onClick={generateSDK}
                  disabled={loading || (!url.trim() && !openapiFile)}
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

            <div className="input-method">
              <h3>OpenAPI Upload</h3>
              <div className="file-upload">
                <input
                  type="file"
                  accept=".json,.yaml,.yml"
                  onChange={(e) => setOpenapiFile(e.target.files[0])}
                  disabled={loading}
                  className="file-input"
                />
                {openapiFile && (
                  <button
                    onClick={handleOpenAPIUpload}
                    disabled={loading}
                    className="btn btn-primary"
                  >
                    Upload & Generate
                  </button>
                )}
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

          {lastSchema && lastSchema.endpoints && (
            <div className="confidence-section">
              <div className="card-header">
                <h3 className="card-title">Endpoint Confidence Scores</h3>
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
                      const filteredEndpoints = lastSchema.endpoints.filter(
                        endpoint => endpoint.confidence_score >= confidenceThreshold
                      );
                      if (filteredEndpoints.length === 0) {
                        setError('No endpoints meet the confidence threshold');
                        return;
                      }
                      const filteredSchema = {
                        ...lastSchema,
                        endpoints: filteredEndpoints
                      };
                      regenerateSDK({
                        api_schema: filteredSchema,
                        language: language,
                        url: url
                      });
                    }}
                    disabled={loading}
                    className="btn btn-secondary"
                  >
                    Generate with Filtered Endpoints
                  </button>
                </div>
              </div>
              <div className="confidence-list">
                {lastSchema.endpoints.map((endpoint, index) => (
                  <div key={index} className="confidence-item">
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

          {generatedCode && (
            <div className="results">
              {lastGenerationId && (
                <p className="generation-id">
                  Generation ID: {lastGenerationId}
                </p>
              )}
              <div className="result-header">
                <div className="result-title">Generated {language.charAt(0).toUpperCase() + language.slice(1)} SDK</div>
                <div className="result-actions">
                  <button
                    onClick={handleCopyCode}
                    className={`btn btn-secondary ${copySuccess ? 'copied' : ''}`}
                  >
                    {copySuccess ? 'Copied!' : 'Copy Code'}
                  </button>
                  <button
                    onClick={downloadSDK}
                    disabled={loading || !lastSchema}
                    className="btn btn-secondary"
                  >
                    Download Package
                  </button>
                </div>
              </div>
              
              <div className="code-block">
                <button
                  onClick={handleCopyCode}
                  className={`copy-btn ${copySuccess ? 'copied' : ''}`}
                >
                  {copySuccess ? 'Copied!' : 'Copy'}
                </button>
                <pre>{generatedCode}</pre>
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
                            setError(formatError(err));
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
                        <p>{endpoint.result.error}</p>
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
