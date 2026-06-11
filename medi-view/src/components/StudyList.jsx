import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Activity, User } from 'lucide-react';

export default function StudyList({ onSelectStudy, activeStudyId }) {
  const [studies, setStudies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStudies = async () => {
      try {
        const response = await axios.get('http://localhost:3001/api/orthanc/studies?expand');
        setStudies(response.data);
      } catch (error) {
        console.error("Error fetching studies:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStudies();
  }, []);

  if (loading) {
    return <div className="p-4 text-secondary">Loading studies...</div>;
  }

  if (studies.length === 0) {
    return <div className="p-4 text-secondary">No studies found in PACS.</div>;
  }

  return (
    <div className="study-list">
      {studies.map(study => {
        const tags = study.MainDicomTags || {};
        const patientTags = study.PatientMainDicomTags || {};
        
        return (
          <div 
            key={study.ID}
            className={`study-item ${activeStudyId === study.ID ? 'active' : ''}`}
            onClick={() => onSelectStudy(study.ID)}
          >
            <div className="study-title flex items-center gap-2">
              <User size={14} />
              {patientTags.PatientName || 'Unknown Patient'}
            </div>
            <div className="study-meta mt-1">
              <span>{tags.StudyDate ? formatDicomDate(tags.StudyDate) : 'Unknown Date'}</span>
              <span className="flex items-center gap-1"><Activity size={12}/> {tags.StudyDescription || 'No Description'}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function formatDicomDate(dicomDate) {
  if (!dicomDate || dicomDate.length !== 8) return dicomDate;
  return `${dicomDate.substring(0,4)}-${dicomDate.substring(4,6)}-${dicomDate.substring(6,8)}`;
}
