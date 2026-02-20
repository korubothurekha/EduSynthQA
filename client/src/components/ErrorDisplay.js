import React from 'react';
import { AlertTriangle, RefreshCw, Upload } from 'lucide-react';
import './ErrorDisplay.css';

function ErrorDisplay({ error, onRetry, onUploadNew }) {
  const isContentError = error.error === 'Content quality insufficient';

  return (
    <div className={`error-display ${isContentError ? 'content-error' : ''}`}>
      <div className="error-icon">
        <AlertTriangle size={32} />
      </div>
      
      <h3 className="error-title">{error.error}</h3>
      <p className="error-message">{error.message}</p>
      
      {error.accuracy && (
        <div className="accuracy-info">
          <span className="accuracy-label">Achieved Accuracy:</span>
          <span className="accuracy-value">{(error.accuracy * 100).toFixed(1)}%</span>
          <span className="accuracy-threshold">(Minimum required: 60%)</span>
        </div>
      )}
      
      {error.attempts && (
        <p className="attempts-info">Attempted {error.attempts} regeneration(s)</p>
      )}
      
      <div className="error-actions">
        {!isContentError && (
          <button className="action-btn secondary" onClick={onRetry}>
            <RefreshCw size={18} />
            Try Again
          </button>
        )}
        <button className="action-btn primary" onClick={onUploadNew}>
          <Upload size={18} />
          Upload Different File
        </button>
      </div>
      
      {isContentError && (
        <div className="tips">
          <h4>Tips for better results:</h4>
          <ul>
            <li>Use well-structured educational content</li>
            <li>Include clear topics and explanations</li>
            <li>Avoid heavily formatted or image-based PDFs</li>
            <li>Ensure text is readable and not scanned</li>
          </ul>
        </div>
      )}
    </div>
  );
}

export default ErrorDisplay;


