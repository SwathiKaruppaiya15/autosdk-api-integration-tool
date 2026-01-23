import React, { useState } from 'react';
import './App.css';
import { apiService } from './services/api';
import { copyToClipboard, downloadFile, formatError } from './utils/helpers';

function App() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [generatedCode, setGeneratedCode] = useState('');
  const [lastSchema, setLastSchema] = useState(null);
  const [error, setError] = useState('');
  const [currentStep, setCurrentStep] = useState('idle');
  const [copySuccess, setCopySuccess] = useState(false);

  const resetState = () => {
    setError('');
    setGeneratedCode('');
    setLastSchema(null);
    setCurrentStep('idle');
    setCopySuccess(false);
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

  const generateSDK = async () => {
    if (!url.trim()) {
      setError('Please enter a valid API documentation URL');
      return;
    }

    setLoading(true);
    resetState();

    try {
      // Step 1: Ingest
      setCurrentStep('ingesting');
      const ingestData = await apiService.ingest(url.trim());
      
      if (!ingestData.text) {
        throw new Error('No content could be extracted from the provided URL');
      }

      // Step 2: Extract
      setCurrentStep('extracting');
      const schema = await apiService.extract(ingestData.text);

      // Step 3: Generate
      setCurrentStep('generating');
      const generateData = await apiService.generateSdk(schema);
      
      setGeneratedCode(generateData.code || '');
      setLastSchema(schema);
      setCurrentStep('completed');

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
      const blob = await apiService.downloadSdk(lastSchema);
      downloadFile(blob, 'sdk.zip');
    } catch (err) {
      setError(formatError(err));
    }
  };

  return (
    <div className="App">
      <div className="main-container">
        <header className="header">
          <div className="logo">
            <div className="logo-icon">SDK</div>
            <div className="logo-text">Auto SDK</div>
          </div>
          <div className="tagline">Generate SDKs from API documentation instantly</div>
        </header>

        <main className="card">
          <div className="card-header">
            <h1 className="card-title">API Documentation URL</h1>
          </div>
          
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
              disabled={loading || !url.trim()}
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

          {generatedCode && (
            <div className="results">
              <div className="result-header">
                <div className="result-title">Generated SDK</div>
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
      </div>
    </div>
  );
}

export default App;
