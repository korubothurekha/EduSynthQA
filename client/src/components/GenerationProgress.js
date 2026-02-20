import React from 'react';
import { Upload, FileSearch, Sparkles, CheckCircle } from 'lucide-react';
import './GenerationProgress.css';

const steps = [
  { id: 'uploading', label: 'Uploading', icon: Upload },
  { id: 'processing', label: 'Processing', icon: FileSearch },
  { id: 'generating', label: 'Generating', icon: Sparkles },
  { id: 'validating', label: 'Validating', icon: CheckCircle }
];

function GenerationProgress({ progress }) {
  const currentIndex = steps.findIndex(s => s.id === progress.step);

  return (
    <div className="generation-progress">
      <div className="progress-steps">
        {steps.map((step, index) => {
          const Icon = step.icon;
          const isActive = step.id === progress.step;
          const isComplete = index < currentIndex;
          
          return (
            <div 
              key={step.id}
              className={`progress-step ${isActive ? 'active' : ''} ${isComplete ? 'complete' : ''}`}
            >
              <div className="step-icon">
                {isActive && <div className="pulse-ring"></div>}
                <Icon size={20} />
              </div>
              <span className="step-label">{step.label}</span>
            </div>
          );
        })}
      </div>
      
      <div className="progress-bar-container">
        <div 
          className="progress-bar-fill"
          style={{ width: `${((currentIndex + 1) / steps.length) * 100}%` }}
        ></div>
      </div>
      
      <p className="progress-message">{progress.message}</p>
    </div>
  );
}

export default GenerationProgress;


