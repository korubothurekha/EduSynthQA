import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, X, FileType, File } from 'lucide-react';
import './FileUpload.css';

function FileUpload({ onFileSelect, selectedFile, disabled }) {
  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles.length > 0) {
      onFileSelect(acceptedFiles[0]);
    }
  }, [onFileSelect]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'text/plain': ['.txt'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
    },
    maxFiles: 1,
    disabled
  });

  const getFileIcon = (type) => {
    if (type?.includes('pdf')) return <FileText className="file-icon pdf" />;
    if (type?.includes('word') || type?.includes('document')) return <FileType className="file-icon docx" />;
    return <File className="file-icon txt" />;
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const removeFile = (e) => {
    e.stopPropagation();
    onFileSelect(null);
  };

  return (
    <div className="file-upload-container">
      <div 
        {...getRootProps()} 
        className={`dropzone ${isDragActive ? 'active' : ''} ${selectedFile ? 'has-file' : ''} ${disabled ? 'disabled' : ''}`}
      >
        <input {...getInputProps()} />
        
        {selectedFile ? (
          <div className="selected-file">
            {getFileIcon(selectedFile.type)}
            <div className="file-info">
              <span className="file-name">{selectedFile.name}</span>
              <span className="file-size">{formatFileSize(selectedFile.size)}</span>
            </div>
            <button className="remove-btn" onClick={removeFile} disabled={disabled}>
              <X size={18} />
            </button>
          </div>
        ) : (
          <div className="upload-prompt">
            <div className="upload-icon">
              <Upload size={32} />
            </div>
            <div className="upload-text">
              <p className="primary-text">
                {isDragActive ? 'Drop your file here' : 'Drag & drop your document'}
              </p>
              <p className="secondary-text">or click to browse</p>
            </div>
            <div className="supported-formats">
              <span className="format-badge pdf">PDF</span>
              <span className="format-badge txt">TXT</span>
              <span className="format-badge docx">DOCX</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default FileUpload;


