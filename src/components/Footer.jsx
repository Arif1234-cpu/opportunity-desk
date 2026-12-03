import React from 'react';
import { ShieldCheck, Heart, Info, BookOpen } from 'lucide-react';

export function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="grid-3" style={{ marginBottom: '2rem' }}>
          {/* Column 1: Platform Purpose */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <span style={{ color: '#2563eb', fontWeight: 800, fontSize: '1.2rem' }}>Opportunity</span>
              <span style={{ color: '#0f172a', fontWeight: 800, fontSize: '1.2rem' }}>Desk</span>
            </div>
            <p style={{ fontSize: '0.85rem', color: '#64748b', lineHeight: 1.6 }}>
              A transparent, verified scholarship and grant discovery platform. Built initially for Aligarh Muslim University (AMU) students, Uttar Pradesh state schemes, and National Scholarship Portal (NSP) programs.
            </p>
          </div>

          {/* Column 2: Data Integrity Principles */}
          <div>
            <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <ShieldCheck size={16} style={{ color: '#2563eb' }} />
              Data Integrity Standards
            </h4>
            <ul style={{ listStyle: 'none', fontSize: '0.825rem', color: '#64748b', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              <li>• Records preserve exact source notices and page citations.</li>
              <li>• Historical deadlines are never reused as current deadlines.</li>
              <li>• Repayable loans (Qard-e-Hasna) are kept separate from grants.</li>
              <li>• No fabricated statistics, counts, or decorative fake charts.</li>
            </ul>
          </div>

          {/* Column 3: Engineering Context */}
          <div>
            <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <BookOpen size={16} style={{ color: '#2563eb' }} />
              Developer &amp; Architecture
            </h4>
            <p style={{ fontSize: '0.825rem', color: '#64748b', lineHeight: 1.6, marginBottom: '0.5rem' }}>
              Engineered by a Computer Engineering student (ZHCET, AMU) as a full-stack portfolio system featuring Node.js, Express, React, and transparent rule-based eligibility evaluation.
            </p>
            <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
              Current academic cycle: 2026-27
            </span>
          </div>
        </div>

        {/* Bottom bar */}
        <div
          style={{
            borderTop: '1px solid #f1f5f9',
            paddingTop: '1.25rem',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '0.8rem',
            color: '#94a3b8'
          }}
        >
          <span>&copy; {new Date().getFullYear()} OpportunityDesk. Open student utility platform.</span>
          <span>Designed with light-theme contrast, clarity, and verifiable citations.</span>
        </div>
      </div>
    </footer>
  );
}
