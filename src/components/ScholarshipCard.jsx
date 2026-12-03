import React from 'react';
import { Bookmark, ExternalLink, GraduationCap, Building2, IndianRupee, Calendar, Clock, Globe, MapPin, FileText, Send } from 'lucide-react';
import { CycleStatusBadge } from './CycleStatusBadge';
import { useAuth } from '../context/AuthContext';

export function ScholarshipCard({ scholarship, onSelect }) {
  const { isScholarshipSaved, toggleSaveScholarship } = useAuth();
  const saved = isScholarshipSaved(scholarship.id);

  const isLoan = scholarship.awardType === 'qard_e_hasna_loan';
  const subType = scholarship.submissionType || (scholarship.officialUrl ? 'online_portal' : 'offline_physical');

  return (
    <article className="card scholarship-card" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Top Meta */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.75rem', marginBottom: '0.75rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center' }}>
          <span className="badge badge-category">{scholarship.category || 'Scholarship'}</span>
          {isLoan ? (
            <span className="badge badge-loan" title="Interest-free loan repayable once recipient starts earning">
              Qard-e-Hasna (Loan)
            </span>
          ) : (
            <span className="badge" style={{ backgroundColor: '#f0fdf4', color: '#166534', border: '1px solid #bbf7d0' }}>
              Grant / Award
            </span>
          )}

          {/* Submission Mode Indicator Badge */}
          {subType === 'online_portal' && (
            <span className="badge" style={{ backgroundColor: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe' }} title="Submitted via official online portal">
              <Globe size={11} />
              Online Portal
            </span>
          )}
          {subType === 'offline_physical' && (
            <span className="badge" style={{ backgroundColor: '#fffbeb', color: '#b45309', border: '1px solid #fde68a' }} title="Physical form submitted in person (No online portal)">
              <MapPin size={11} />
              Offline Form
            </span>
          )}
          {subType === 'google_form_notice' && (
            <span className="badge" style={{ backgroundColor: '#fdf4ff', color: '#86198f', border: '1px solid #f5d0fe' }} title="Issued via university circular & Google Form">
              <FileText size={11} />
              Circular &amp; Form
            </span>
          )}
          {subType === 'offline_postal' && (
            <span className="badge" style={{ backgroundColor: '#f0fdfa', color: '#0f766e', border: '1px solid #99f6e4' }} title="Proforma submitted via speed post">
              <Send size={11} />
              By Speed Post
            </span>
          )}

          <CycleStatusBadge status={scholarship.currentStatus} timelineWindow={scholarship.timelineWindow} />
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleSaveScholarship(scholarship.id);
          }}
          className="btn btn-sm btn-outline"
          style={{
            padding: '0.35rem 0.5rem',
            color: saved ? '#2563eb' : '#64748b',
            borderColor: saved ? '#93c5fd' : '#e2e8f0',
            backgroundColor: saved ? '#eff6ff' : '#ffffff'
          }}
          title={saved ? 'Remove from saved' : 'Save scholarship'}
          aria-label={saved ? 'Remove from saved' : 'Save scholarship'}
        >
          <Bookmark size={15} fill={saved ? '#2563eb' : 'none'} />
        </button>
      </div>

      {/* Title & Provider */}
      <div style={{ marginBottom: '0.75rem' }}>
        <h3
          onClick={() => onSelect && onSelect(scholarship.id)}
          style={{
            fontSize: '1.05rem',
            fontWeight: 600,
            color: '#0f172a',
            cursor: 'pointer',
            lineHeight: 1.35,
            marginBottom: '0.25rem'
          }}
        >
          {scholarship.name}
        </h3>
        <p style={{ fontSize: '0.825rem', color: '#475569', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          <Building2 size={13} style={{ flexShrink: 0 }} />
          <span>{scholarship.provider}</span>
        </p>
      </div>

      {/* Key Award & Eligibility Highlights */}
      <div
        style={{
          backgroundColor: '#f8fafc',
          borderRadius: '8px',
          padding: '0.65rem 0.85rem',
          fontSize: '0.825rem',
          color: '#334155',
          marginBottom: '1rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.4rem',
          border: '1px solid #f1f5f9'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <IndianRupee size={13} style={{ color: '#059669', flexShrink: 0 }} />
          <span>
            <strong>Benefit:</strong> {scholarship.awardBenefit || 'Tuition and academic grant assistance'}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.4rem' }}>
          <GraduationCap size={13} style={{ color: '#2563eb', flexShrink: 0, marginTop: '2px' }} />
          <span style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            <strong>Eligibility:</strong> {scholarship.institutionEligibility || scholarship.studyLevel || 'Check eligibility guidelines'}
          </span>
        </div>
      </div>

      {/* Specific criteria tag row */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginBottom: '1rem', fontSize: '0.75rem' }}>
        {scholarship.marksMeritRule && !scholarship.marksMeritRule.includes('Not specified') && (
          <span style={{ backgroundColor: '#f1f5f9', padding: '0.2rem 0.5rem', borderRadius: '4px', color: '#334155', fontWeight: 500 }}>
            {scholarship.marksMeritRule.length > 35 ? scholarship.marksMeritRule.slice(0, 35) + '…' : scholarship.marksMeritRule}
          </span>
        )}
        {scholarship.incomeNeedRule && !scholarship.incomeNeedRule.includes('Not stated') && (
          <span style={{ backgroundColor: '#f1f5f9', padding: '0.2rem 0.5rem', borderRadius: '4px', color: '#334155', fontWeight: 500 }}>
            {scholarship.incomeNeedRule.length > 35 ? scholarship.incomeNeedRule.slice(0, 35) + '…' : scholarship.incomeNeedRule}
          </span>
        )}
      </div>

      {/* Action footer */}
      <div style={{ marginTop: 'auto', paddingTop: '0.75rem', borderTop: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: '0.75rem', color: '#475569', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          <Calendar size={12} style={{ color: '#2563eb' }} />
          <span style={{ display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden', maxWidth: '175px' }}>
            {scholarship.timelineWindow || scholarship.sourceCycle || 'Annual Cycle'}
          </span>
        </span>

        <button
          onClick={() => onSelect && onSelect(scholarship.id)}
          className="btn btn-sm btn-outline"
          style={{ fontSize: '0.8rem', gap: '0.35rem' }}
        >
          View Details
          <ExternalLink size={13} />
        </button>
      </div>
    </article>
  );
}
