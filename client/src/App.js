import React, { useState } from 'react';
import Header from './components/Header';
import FileUpload from './components/FileUpload';
import QuestionTypeSelector from './components/QuestionTypeSelector';
import GenerationProgress from './components/GenerationProgress';
import QADisplay from './components/QADisplay';
import ErrorDisplay from './components/ErrorDisplay';
import { generateQA, exportToPDF } from './services/api';
import './App.css';

function App() {
  const [file, setFile] = useState(null);
  const [questionTypes, setQuestionTypes] = useState(['mcq', 'short_answer', 'true_false', 'fill_blanks']);
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState({ step: '', message: '' });
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleFileSelect = (selectedFile) => {
    setFile(selectedFile);
    setError(null);
    setResult(null);
  };

  const handleGenerate = async () => {
    if (!file) return;

    setIsGenerating(true);
    setError(null);
    setResult(null);

    try {
      setProgress({ step: 'uploading', message: 'Uploading your document...' });
      
      // Small delay for UX
      await new Promise(r => setTimeout(r, 500));
      setProgress({ step: 'processing', message: 'Extracting content from document...' });
      
      await new Promise(r => setTimeout(r, 500));
      setProgress({ step: 'generating', message: 'Generating Q&A pairs with AI...' });
      
      const response = await generateQA(file, questionTypes);
      
      setProgress({ step: 'validating', message: 'Validating generated content...' });
      await new Promise(r => setTimeout(r, 300));

      setResult(response.data);
      setProgress({ step: 'complete', message: 'Generation complete!' });
    } catch (err) {
      console.error('Generation error:', err);
      setError(err.response?.data || { 
        error: 'Generation failed', 
        message: err.message 
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExportPDF = async () => {
    if (!result) return;

    try {
      const blob = await exportToPDF(result.data.qaDataset, result.data.metadata);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `EduSynthQA_${Date.now()}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      console.error('Export error:', err);
      setError({ error: 'Export failed', message: 'Could not generate PDF' });
    }
  };

  const handleReset = () => {
    setFile(null);
    setResult(null);
    setError(null);
    setProgress({ step: '', message: '' });
  };

  return (
    <div className="app">
      <Header />
      
      <main className="main-content">
        {!result ? (
          <div className="upload-section">
            <div className="section-header">
              <h2>Upload Educational Content</h2>
              <p>Transform your documents into interactive Q&A datasets</p>
            </div>

            <FileUpload 
              onFileSelect={handleFileSelect} 
              selectedFile={file}
              disabled={isGenerating}
            />

            {file && (
              <>
                <QuestionTypeSelector
                  selectedTypes={questionTypes}
                  onTypesChange={setQuestionTypes}
                  disabled={isGenerating}
                />

                <button 
                  className="generate-btn"
                  onClick={handleGenerate}
                  disabled={isGenerating || questionTypes.length === 0}
                >
                  {isGenerating ? (
                    <>
                      <span className="spinner"></span>
                      Generating...
                    </>
                  ) : (
                    <>
                      <span className="icon">✨</span>
                      Generate Q&A Dataset
                    </>
                  )}
                </button>
              </>
            )}

            {isGenerating && <GenerationProgress progress={progress} />}
            
            {error && (
              <ErrorDisplay 
                error={error} 
                onRetry={handleGenerate}
                onUploadNew={handleReset}
              />
            )}
          </div>
        ) : (
          <QADisplay 
            data={result.data}
            onExportPDF={handleExportPDF}
            onGenerateNew={handleReset}
          />
        )}
      </main>

      <footer className="footer">
        <p>EduSynthQA — Powered by Gemini AI</p>
      </footer>
    </div>
  );
}

export default App;

