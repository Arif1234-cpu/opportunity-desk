import React from 'react';
import { ShieldAlert } from 'lucide-react';

export function HonestNoticeBanner() {
  return (
    <aside className="notice-banner" aria-label="Data integrity announcement">
      <div className="container">
        <ShieldAlert size={16} style={{ color: '#2563eb', flexShrink: 0 }} />
        <span>
          <strong>Data Integrity Note:</strong> Opportunities are marked as open only when supported by verifiable current-cycle notices. Historical deadlines are never reused as current deadlines.
        </span>
      </div>
    </aside>
  );
}
