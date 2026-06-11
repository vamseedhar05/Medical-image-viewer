import React, { useEffect, useState } from 'react';
import StudyList from './components/StudyList';
import CornerstoneViewer from './components/CornerstoneViewer';
import SummaryPanel from './components/SummaryPanel';
import initCornerstone from './utils/cornerstoneInit';
import { PanelRightClose, PanelRightOpen, Stethoscope } from 'lucide-react';

function App() {
  const [isCornerstoneInitialized, setIsCornerstoneInitialized] = useState(false);
  const [activeStudyId, setActiveStudyId] = useState(null);
  const [activeStudyMetadata, setActiveStudyMetadata] = useState(null);
  const [isSummaryPanelOpen, setIsSummaryPanelOpen] = useState(false);

  useEffect(() => {
    // Initialize Cornerstone and its tools on mount
    try {
      initCornerstone();
      setIsCornerstoneInitialized(true);
    } catch (e) {
      console.error("Failed to initialize Cornerstone:", e);
    }
  }, []);

  return (
    <div className="app-container">
      {/* Sidebar: Study List */}
      <div className="sidebar">
        <div className="sidebar-header">
          <Stethoscope className="text-accent" size={24} />
          <h1>MediView</h1>
        </div>
        <div className="sidebar-content">
          <h2 className="text-sm font-semibold text-secondary mb-4 uppercase tracking-wider">Available Studies</h2>
          <StudyList 
            activeStudyId={activeStudyId}
            onSelectStudy={(id) => setActiveStudyId(id)}
          />
        </div>
      </div>

      {/* Main Area: Viewer */}
      <div className="main-area">
        {/* Top Header for Main Area */}
        <div style={{ height: '56px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px', background: 'rgba(0,0,0,0.2)', backdropFilter: 'blur(4px)', zIndex: 10 }}>
          <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
            {activeStudyId ? `Viewing Study: ${activeStudyId}` : 'No Study Selected'}
          </div>
          
          <button 
            className={`summary-toggle-btn ${isSummaryPanelOpen ? 'active' : ''}`}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 16px', borderRadius: '999px', border: '1px solid', fontSize: '0.875rem', fontWeight: 500, cursor: 'pointer', transition: 'all 0.2s', ...(isSummaryPanelOpen ? { background: 'var(--accent)', borderColor: 'var(--accent)', color: 'white' } : { background: 'transparent', borderColor: 'var(--border)', color: 'var(--text-secondary)' }) }}
            onClick={() => setIsSummaryPanelOpen(!isSummaryPanelOpen)}
          >
            {isSummaryPanelOpen ? <PanelRightClose size={16}/> : <PanelRightOpen size={16}/>}
            AI Summary
          </button>
        </div>

        {/* Viewer Container */}
        <div style={{ flex: 1, position: 'relative', overflow: 'hidden', display: 'flex' }}>
          {isCornerstoneInitialized ? (
            <CornerstoneViewer 
              studyId={activeStudyId} 
              onMetadataLoaded={setActiveStudyMetadata}
            />
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', color: 'var(--text-secondary)' }}>
              Initializing Viewer...
            </div>
          )}
        </div>
        
        {/* Summary Panel */}
        <SummaryPanel 
          isOpen={isSummaryPanelOpen} 
          onClose={() => setIsSummaryPanelOpen(false)}
          studyMetadata={activeStudyMetadata}
        />
      </div>
    </div>
  );
}

export default App;
