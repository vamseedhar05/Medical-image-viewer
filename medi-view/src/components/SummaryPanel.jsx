import React, { useState } from 'react';
import axios from 'axios';
import { Bot, FileText, X } from 'lucide-react';

export default function SummaryPanel({ isOpen, onClose, studyMetadata }) {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const generateSummary = async () => {
    if (!studyMetadata) return;
    
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post('http://localhost:3001/api/summarize', {
        metadata: studyMetadata.PatientMainDicomTags || studyMetadata.MainDicomTags
      });
      setSummary(response.data.summary);
    } catch (err) {
      console.error(err);
      setError("Failed to generate summary. Please check your API key and backend server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`summary-panel ${isOpen ? 'open' : ''}`}>
      <div className="summary-header">
        <h2 className="flex items-center gap-2 font-semibold">
          <Bot size={20} className="text-accent" /> 
          AI AI Summary
        </h2>
        <button onClick={onClose} className="text-secondary hover:text-primary transition-colors">
          <X size={20} />
        </button>
      </div>

      <div className="summary-content">
        {!studyMetadata ? (
          <p className="text-secondary">Please select a study to generate a summary.</p>
        ) : (
          <>
            <div className="mb-6 bg-black bg-opacity-20 p-4 rounded-lg border border-[var(--border)]">
              <h3 className="text-sm font-semibold mb-2 flex items-center gap-2">
                <FileText size={16} /> Study Context
              </h3>
              <div className="text-xs text-secondary space-y-1 font-mono">
                <p>Patient ID: {studyMetadata.PatientMainDicomTags?.PatientID || 'N/A'}</p>
                <p>Description: {studyMetadata.MainDicomTags?.StudyDescription || 'N/A'}</p>
                <p>Date: {studyMetadata.MainDicomTags?.StudyDate || 'N/A'}</p>
              </div>
            </div>

            {summary ? (
              <div className="prose prose-invert prose-sm">
                <p style={{ whiteSpace: 'pre-wrap' }}>{summary}</p>
              </div>
            ) : error ? (
              <div className="text-danger bg-danger bg-opacity-10 p-3 rounded text-sm border border-danger border-opacity-20">
                {error}
              </div>
            ) : (
              <p className="text-secondary text-sm">
                Click the button below to generate an AI-powered summary of this study's metadata using Google Gemini.
              </p>
            )}

            <button 
              className="generate-btn" 
              onClick={generateSummary}
              disabled={loading}
            >
              {loading ? (
                <><span className="spinner">↻</span> Generating...</>
              ) : (
                <>Generate AI Summary</>
              )}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
