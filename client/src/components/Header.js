import React from 'react';
import { BookOpen, Sparkles } from 'lucide-react';
import './Header.css';

function Header() {
  return (
    <header className="header">
      <div className="header-content">
        <div className="logo">
          <div className="logo-icon">
            <BookOpen size={28} />
            <Sparkles size={16} className="sparkle" />
          </div>
          <div className="logo-text">
            <h1>EduSynthQA</h1>
            <span className="tagline">AI-Powered Q&A Generator</span>
          </div>
        </div>
        
        <nav className="nav">
          <a href="#how-it-works" className="nav-link">How it works</a>
          <div className="status-badge">
            <span className="status-dot"></span>
            Gemini Online
          </div>
        </nav>
      </div>
    </header>
  );
}

export default Header;


