import React, { useEffect, useRef, useState } from 'react';
import * as cornerstone from 'cornerstone-core';
import * as cornerstoneTools from 'cornerstone-tools';
import axios from 'axios';
import { ChevronLeft, ChevronRight, Maximize, MousePointer2, Pencil, Search, SunMedium } from 'lucide-react';

export default function CornerstoneViewer({ studyId, onMetadataLoaded }) {
  const elementRef = useRef(null);
  const [seriesList, setSeriesList] = useState([]);
  const [activeSeriesIndex, setActiveSeriesIndex] = useState(0);
  const [instances, setInstances] = useState([]);
  const [activeInstanceIndex, setActiveInstanceIndex] = useState(0);
  const [activeTool, setActiveTool] = useState('Wwwc');
  const [isLoading, setIsLoading] = useState(false);
  const [viewportData, setViewportData] = useState(null);

  // Fetch Series when Study changes
  useEffect(() => {
    if (!studyId) return;
    const fetchSeries = async () => {
      try {
        setIsLoading(true);
        const response = await axios.get(`http://localhost:3001/api/orthanc/studies/${studyId}/series`);
        setSeriesList(response.data);
        setActiveSeriesIndex(0);
        
        // Fetch study metadata for summarization
        const studyResponse = await axios.get(`http://localhost:3001/api/orthanc/studies/${studyId}`);
        if (onMetadataLoaded) onMetadataLoaded(studyResponse.data);
        
      } catch (error) {
        console.error("Error fetching series:", error);
      }
    };
    fetchSeries();
  }, [studyId]);

  // Fetch Instances when Series changes
  useEffect(() => {
    if (seriesList.length === 0) return;
    const fetchInstances = async () => {
      try {
        setIsLoading(true);
        const seriesId = seriesList[activeSeriesIndex].ID;
        const response = await axios.get(`http://localhost:3001/api/orthanc/series/${seriesId}/instances`);
        // Sort instances if needed, Orthanc returns them but maybe not ordered by instance number
        setInstances(response.data);
        setActiveInstanceIndex(0);
      } catch (error) {
        console.error("Error fetching instances:", error);
      }
    };
    fetchInstances();
  }, [seriesList, activeSeriesIndex]);

  // Enable Cornerstone Element
  useEffect(() => {
    if (!elementRef.current) return;
    cornerstone.enable(elementRef.current);
    
    const onImageRendered = (e) => {
      const viewport = cornerstone.getViewport(elementRef.current);
      setViewportData({
        ww: Math.round(viewport.voi.windowWidth),
        wl: Math.round(viewport.voi.windowCenter),
        zoom: viewport.scale.toFixed(2)
      });
    };

    elementRef.current.addEventListener('cornerstoneimagerendered', onImageRendered);

    return () => {
      if (elementRef.current) {
        elementRef.current.removeEventListener('cornerstoneimagerendered', onImageRendered);
        cornerstone.disable(elementRef.current);
      }
    };
  }, []);

  // Load Image
  useEffect(() => {
    if (instances.length === 0 || !elementRef.current) return;
    
    const loadDicom = async () => {
      try {
        setIsLoading(true);
        const instanceId = instances[activeInstanceIndex].ID;
        const url = `wadouri:http://localhost:3001/api/orthanc/instances/${instanceId}/file`;
        
        const image = await cornerstone.loadImage(url);
        
        // Ensure element is enabled before displaying (React Strict Mode fix)
        try {
          cornerstone.getEnabledElement(elementRef.current);
        } catch (e) {
          cornerstone.enable(elementRef.current);
        }
        
        cornerstone.displayImage(elementRef.current, image);
        cornerstone.resize(elementRef.current);
        setIsLoading(false);
      } catch (error) {
        console.error("Error loading image:", error);
        setIsLoading(false);
      }
    };
    
    loadDicom();
  }, [instances, activeInstanceIndex]);

  // Handle Tool Change
  const setTool = (toolName) => {
    cornerstoneTools.setToolActive(toolName, { mouseButtonMask: 1 });
    setActiveTool(toolName);
  };

  // Scroll through instances with wheel
  useEffect(() => {
    const handleWheel = (e) => {
      if (!instances.length) return;
      e.preventDefault();
      if (e.deltaY > 0 && activeInstanceIndex < instances.length - 1) {
        setActiveInstanceIndex(prev => prev + 1);
      } else if (e.deltaY < 0 && activeInstanceIndex > 0) {
        setActiveInstanceIndex(prev => prev - 1);
      }
    };

    const element = elementRef.current;
    if (element) {
      element.addEventListener('wheel', handleWheel);
    }
    return () => {
      if (element) element.removeEventListener('wheel', handleWheel);
    };
  }, [instances, activeInstanceIndex]);

  if (!studyId) {
    return <div style={{ color: 'var(--text-secondary)', padding: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%' }}>Select a study from the sidebar</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%', height: '100%' }}>
      {/* Toolbar */}
      <div className="toolbar">
        <button className={`tool-btn ${activeTool === 'Wwwc' ? 'active' : ''}`} onClick={() => setTool('Wwwc')} title="Window/Level">
          <SunMedium size={18} /> W/L
        </button>
        <button className={`tool-btn ${activeTool === 'Pan' ? 'active' : ''}`} onClick={() => setTool('Pan')} title="Pan">
          <MousePointer2 size={18} /> Pan
        </button>
        <button className={`tool-btn ${activeTool === 'Zoom' ? 'active' : ''}`} onClick={() => setTool('Zoom')} title="Zoom">
          <Search size={18} /> Zoom
        </button>
        <button className={`tool-btn ${activeTool === 'FreehandRoi' ? 'active' : ''}`} onClick={() => setTool('FreehandRoi')} title="Freehand Annotation">
          <Pencil size={18} /> Draw
        </button>
        <div style={{ marginLeft: 'auto', color: 'var(--text-secondary)', fontSize: '0.875rem', display: 'flex', gap: '16px' }}>
          {viewportData && (
            <>
              <span>W: {viewportData.ww} / L: {viewportData.wl}</span>
              <span>Zoom: {viewportData.zoom}x</span>
            </>
          )}
          <span>Image: {activeInstanceIndex + 1} / {instances.length}</span>
        </div>
      </div>

      {/* Viewer Area */}
      <div className="viewer-container" onContextMenu={(e) => e.preventDefault()}>
        <div ref={elementRef} className="dicom-element"></div>
        
        {isLoading && <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', color: 'white', backgroundColor: 'rgba(0,0,0,0.5)', padding: '8px 16px', borderRadius: '4px', zIndex: 20 }}>Loading...</div>}
        
        {/* Overlays */}
        {instances.length > 0 && (
          <>
            <div className="overlay top-left">
               MediView PACS<br/>
               {seriesList[activeSeriesIndex]?.MainDicomTags?.SeriesDescription}
            </div>
            <div className="overlay bottom-left">
               Series: {activeSeriesIndex + 1} / {seriesList.length}<br/>
               Instance: {activeInstanceIndex + 1} / {instances.length}
            </div>
          </>
        )}

        {/* Series Navigator */}
        {seriesList.length > 1 && (
          <div className="series-navigator">
            <button 
              className="series-btn" 
              onClick={() => setActiveSeriesIndex(Math.max(0, activeSeriesIndex - 1))}
              disabled={activeSeriesIndex === 0}
            >
              <ChevronLeft size={20} />
            </button>
            <span className="text-sm font-medium">Series {activeSeriesIndex + 1}</span>
            <button 
              className="series-btn" 
              onClick={() => setActiveSeriesIndex(Math.min(seriesList.length - 1, activeSeriesIndex + 1))}
              disabled={activeSeriesIndex === seriesList.length - 1}
            >
              <ChevronRight size={20} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
