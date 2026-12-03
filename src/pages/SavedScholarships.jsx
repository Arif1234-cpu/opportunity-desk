import React, { useState, useEffect } from 'react';
import { Bookmark, ArrowRight, Trash2, ExternalLink, AlertCircle, Compass } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { ScholarshipCard } from '../components/ScholarshipCard';

export function SavedScholarships({ onSelectScholarship, onNavigate }) {
  const { savedIds, toggleSaveScholarship } = useAuth();
  const [scholarships, setScholarships] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadSaved() {
      setLoading(true);
      try {
        const res = await api.getScholarships();
        if (res.success && res.scholarships) {
          const filtered = res.scholarships.filter(s => savedIds.includes(s.id));
          setScholarships(filtered);
        }
      } catch (err) {
        console.error('Failed to load saved scholarships:', err);
      } finally {
        setLoading(false);
      }
    }
    loadSaved();
  }, [savedIds]);

  return (
    <div className="saved-page" style={{ padding: '2.5rem 0' }}>
      <div className="container">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.4rem' }}>
              Saved Scholarships
            </h1>
            <p style={{ fontSize: '0.925rem', color: '#64748b' }}>
              Your shortlisted scholarships, grants, and Qard-e-Hasna opportunities.
            </p>
          </div>

          <button
            onClick={() => onNavigate('scholarships')}
            className="btn btn-outline btn-sm"
          >
            <Compass size={14} />
            Explore More
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem 0', color: '#64748b' }}>
            Loading your saved scholarships...
          </div>
        ) : scholarships.length === 0 ? (
          <div className="empty-state">
            <Bookmark size={36} style={{ color: '#94a3b8', margin: '0 auto 1rem auto' }} />
            <h3>No saved scholarships yet</h3>
            <p>
              When exploring the scholarship directory, click the bookmark icon on any opportunity card to save it here for quick reference.
            </p>
            <button
              onClick={() => onNavigate('scholarships')}
              className="btn btn-primary"
            >
              Browse Scholarship Directory
            </button>
          </div>
        ) : (
          <div>
            <div style={{ marginBottom: '1.25rem', fontSize: '0.85rem', color: '#64748b' }}>
              You have saved <strong>{scholarships.length}</strong> {scholarships.length === 1 ? 'opportunity' : 'opportunities'}.
            </div>

            <div className="grid-3">
              {scholarships.map(sch => (
                <ScholarshipCard
                  key={sch.id}
                  scholarship={sch}
                  onSelect={(id) => onSelectScholarship(id)}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
