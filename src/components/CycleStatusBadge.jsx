import React from 'react';
import { CheckCircle2, Clock, Calendar, Check, HelpCircle } from 'lucide-react';

export function CycleStatusBadge({ status, timelineWindow }) {
  const norm = (status || '').toLowerCase();
  const label = status || timelineWindow || 'Annual Cycle';

  // Open round the year
  if (norm.includes('round the year') || norm.includes('continuous')) {
    return (
      <span className="badge badge-open" title="Applications accepted continuously">
        <CheckCircle2 size={12} />
        Open Round the Year
      </span>
    );
  }

  // Active / Open cycle
  if (norm.includes('open') || norm.includes('active')) {
    return (
      <span className="badge badge-open" title="Application cycle is active / seasonal window open">
        <CheckCircle2 size={12} />
        {label}
      </span>
    );
  }

  // Annual / Seasonal Window (e.g. Aug–Oct, July–Dec)
  if (norm.includes('annual') || norm.includes('window') || norm.includes('aug') || norm.includes('sept') || norm.includes('july') || norm.includes('oct') || norm.includes('nov') || norm.includes('cycle')) {
    return (
      <span
        className="badge"
        style={{
          backgroundColor: '#eff6ff',
          color: '#1d4ed8',
          border: '1px solid #bfdbfe'
        }}
        title="Annual recurring application window"
      >
        <Calendar size={12} />
        {label}
      </span>
    );
  }

  // Upcoming
  if (norm.includes('upcoming') || norm.includes('not announced')) {
    return (
      <span className="badge badge-unverified" title="Upcoming cycle window">
        <Clock size={12} />
        {label}
      </span>
    );
  }

  // Explicitly Closed / Deadline passed for single non-recurring event
  if (norm.includes('closed') || norm.includes('passed')) {
    return (
      <span className="badge badge-closed" title="Cycle closed for current intake">
        <Clock size={12} />
        {status}
      </span>
    );
  }

  return (
    <span
      className="badge"
      style={{
        backgroundColor: '#f8fafc',
        color: '#475569',
        border: '1px solid #cbd5e1'
      }}
    >
      <Calendar size={12} />
      {label}
    </span>
  );
}
