import React, { useState, useEffect } from 'react';
import {
  CheckSquare, Plus, Clock, FileText, CheckCircle2, XCircle,
  AlertCircle, Trash2, Edit3, Save, ExternalLink, Calendar
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

const STATUS_OPTIONS = [
  'Interested',
  'Preparing documents',
  'Applied',
  'Selected',
  'Not selected',
  'Withdrawn'
];

export function MyApplications({ onSelectScholarship, onNavigate }) {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [allScholarships, setAllScholarships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('All');

  // Modal State for adding new application
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedSchId, setSelectedSchId] = useState('');
  const [newStatus, setNewStatus] = useState('Interested');
  const [newNotes, setNewNotes] = useState('');
  const [newReminder, setNewReminder] = useState('');

  // Inline editing state
  const [editingId, setEditingId] = useState(null);
  const [editNotes, setEditNotes] = useState('');
  const [editReminder, setEditReminder] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const schData = await api.getScholarships();
      if (schData.success && schData.scholarships) {
        setAllScholarships(schData.scholarships);
      }

      if (user) {
        const appData = await api.getApplications();
        if (appData.success && appData.applications) {
          setApplications(appData.applications);
        }
      } else {
        const local = localStorage.getItem('oppdesk_guest_applications');
        setApplications(local ? JSON.parse(local) : []);
      }
    } catch (err) {
      console.error('Failed to load applications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const handleStatusChange = async (appId, nextStatus) => {
    if (user) {
      try {
        await api.updateApplication(appId, { status: nextStatus });
        setApplications(prev => prev.map(a => a.id === appId ? { ...a, status: nextStatus } : a));
      } catch (err) {
        alert('Failed to update status: ' + err.message);
      }
    } else {
      const updated = applications.map(a => a.id === appId ? { ...a, status: nextStatus } : a);
      setApplications(updated);
      localStorage.setItem('oppdesk_guest_applications', JSON.stringify(updated));
    }
  };

  const handleDelete = async (appId) => {
    if (!confirm('Remove this scholarship from your application tracker?')) return;
    if (user) {
      try {
        await api.deleteApplication(appId);
        setApplications(prev => prev.filter(a => a.id !== appId));
      } catch (err) {
        alert('Failed to delete: ' + err.message);
      }
    } else {
      const updated = applications.filter(a => a.id !== appId);
      setApplications(updated);
      localStorage.setItem('oppdesk_guest_applications', JSON.stringify(updated));
    }
  };

  const handleSaveInlineEdit = async (appId) => {
    if (user) {
      try {
        await api.updateApplication(appId, {
          personalNotes: editNotes,
          personalReminderDeadline: editReminder || null
        });
        setApplications(prev => prev.map(a => a.id === appId ? {
          ...a,
          personalNotes: editNotes,
          personalReminderDeadline: editReminder || null
        } : a));
        setEditingId(null);
      } catch (err) {
        alert('Failed to update notes: ' + err.message);
      }
    } else {
      const updated = applications.map(a => a.id === appId ? {
        ...a,
        personalNotes: editNotes,
        personalReminderDeadline: editReminder || null
      } : a);
      setApplications(updated);
      localStorage.setItem('oppdesk_guest_applications', JSON.stringify(updated));
      setEditingId(null);
    }
  };

  const handleAddApplication = async (e) => {
    e.preventDefault();
    if (!selectedSchId) {
      alert('Please select a scholarship to track.');
      return;
    }

    const sch = allScholarships.find(s => s.id === selectedSchId);
    const newEntry = {
      id: 'app-' + Date.now(),
      scholarshipId: selectedSchId,
      scholarshipName: sch ? sch.name : 'Selected Scholarship',
      status: newStatus,
      personalNotes: newNotes,
      personalReminderDeadline: newReminder || null,
      createdAt: new Date().toISOString()
    };

    if (user) {
      try {
        const res = await api.createApplication(newEntry);
        setApplications(res.applications || [...applications, newEntry]);
      } catch (err) {
        alert('Failed to add application: ' + err.message);
        return;
      }
    } else {
      const updated = [...applications, newEntry];
      setApplications(updated);
      localStorage.setItem('oppdesk_guest_applications', JSON.stringify(updated));
    }

    setModalOpen(false);
    setSelectedSchId('');
    setNewNotes('');
    setNewReminder('');
  };

  const filteredApps = applications.filter(a => {
    if (filterStatus === 'All') return true;
    return a.status === filterStatus;
  });

  return (
    <div className="tracker-page" style={{ padding: '2.5rem 0' }}>
      <div className="container">
        {/* Header */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', marginBottom: '2rem' }}>
          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.4rem' }}>
              My Applications
            </h1>
            <p style={{ fontSize: '0.925rem', color: '#64748b' }}>
              Track the full lifecycle of your scholarship submissions with personal deadlines and custom notes.
            </p>
          </div>

          <button
            onClick={() => setModalOpen(true)}
            className="btn btn-primary"
            style={{ gap: '0.4rem' }}
          >
            <Plus size={16} />
            Track New Scholarship
          </button>
        </div>

        {/* Filter Pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.5rem' }}>
          <button
            onClick={() => setFilterStatus('All')}
            className={`btn btn-sm ${filterStatus === 'All' ? 'btn-primary' : 'btn-outline'}`}
            style={{ borderRadius: '9999px' }}
          >
            All ({applications.length})
          </button>
          {STATUS_OPTIONS.map(st => {
            const count = applications.filter(a => a.status === st).length;
            return (
              <button
                key={st}
                onClick={() => setFilterStatus(st)}
                className={`btn btn-sm ${filterStatus === st ? 'btn-primary' : 'btn-outline'}`}
                style={{ borderRadius: '9999px' }}
              >
                {st} ({count})
              </button>
            );
          })}
        </div>

        {/* Applications List */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem 0', color: '#64748b' }}>
            Loading your application pipeline...
          </div>
        ) : filteredApps.length === 0 ? (
          <div className="empty-state">
            <CheckSquare size={36} style={{ color: '#94a3b8', margin: '0 auto 1rem auto' }} />
            <h3>No applications in this category</h3>
            <p>
              {filterStatus === 'All'
                ? 'You are not currently tracking any scholarship applications. Add opportunities from the directory to monitor deadlines and documents.'
                : `No opportunities currently marked with status "${filterStatus}".`}
            </p>
            <button onClick={() => setModalOpen(true)} className="btn btn-primary">
              Track a Scholarship
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {filteredApps.map(app => {
              const matchedSch = allScholarships.find(s => s.id === app.scholarshipId);
              const isEditing = editingId === app.id;

              return (
                <div
                  key={app.id}
                  className="card"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1rem',
                    borderLeft: app.status === 'Selected'
                      ? '4px solid #16a34a'
                      : app.status === 'Applied'
                      ? '4px solid #2563eb'
                      : app.status === 'Preparing documents'
                      ? '4px solid #d97706'
                      : app.status === 'Not selected'
                      ? '4px solid #dc2626'
                      : '4px solid #94a3b8'
                  }}
                >
                  {/* Top Bar: Title, Status Select, & Actions */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                        <h3
                          onClick={() => onSelectScholarship(app.scholarshipId)}
                          style={{ fontSize: '1.1rem', fontWeight: 600, color: '#0f172a', cursor: 'pointer' }}
                        >
                          {app.scholarshipName}
                        </h3>
                        {matchedSch && (
                          <button
                            onClick={() => onSelectScholarship(app.scholarshipId)}
                            className="btn btn-sm btn-outline"
                            style={{ padding: '0.15rem 0.4rem', border: 'none', color: '#2563eb' }}
                            title="View official criteria"
                          >
                            <ExternalLink size={13} />
                          </button>
                        )}
                      </div>
                      <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                        {matchedSch?.provider || 'Scholarship Provider'} • Cycle: {matchedSch?.sourceCycle || 'Recorded'}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <select
                        value={app.status}
                        onChange={(e) => handleStatusChange(app.id, e.target.value)}
                        className="form-control"
                        style={{
                          fontSize: '0.825rem',
                          fontWeight: 600,
                          padding: '0.35rem 0.75rem',
                          width: 'auto',
                          borderRadius: '9999px',
                          backgroundColor:
                            app.status === 'Selected' ? '#f0fdf4' :
                            app.status === 'Applied' ? '#eff6ff' :
                            app.status === 'Preparing documents' ? '#fffbeb' :
                            app.status === 'Not selected' ? '#fef2f2' : '#f8fafc',
                          color:
                            app.status === 'Selected' ? '#166534' :
                            app.status === 'Applied' ? '#1e40af' :
                            app.status === 'Preparing documents' ? '#92400e' :
                            app.status === 'Not selected' ? '#991b1b' : '#334155',
                          borderColor:
                            app.status === 'Selected' ? '#bbf7d0' :
                            app.status === 'Applied' ? '#bfdbfe' :
                            app.status === 'Preparing documents' ? '#fde68a' :
                            app.status === 'Not selected' ? '#fecaca' : '#cbd5e1'
                        }}
                      >
                        {STATUS_OPTIONS.map(opt => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>

                      <button
                        onClick={() => handleDelete(app.id)}
                        className="btn btn-sm btn-outline"
                        style={{ color: '#dc2626', borderColor: '#fca5a5', padding: '0.35rem 0.5rem' }}
                        title="Remove tracking"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  {/* Deadline & Notes Section */}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                      gap: '1rem',
                      backgroundColor: '#f8fafc',
                      borderRadius: '8px',
                      padding: '0.85rem 1rem',
                      fontSize: '0.85rem'
                    }}
                  >
                    {/* User reminder vs Official Deadline */}
                    <div>
                      <div style={{ marginBottom: '0.5rem' }}>
                        <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block' }}>
                          Personal Reminder Deadline:
                        </span>
                        {isEditing ? (
                          <input
                            type="date"
                            value={editReminder}
                            onChange={(e) => setEditReminder(e.target.value)}
                            className="form-control"
                            style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem', marginTop: '0.2rem' }}
                          />
                        ) : (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.2rem' }}>
                            <Calendar size={14} style={{ color: '#2563eb' }} />
                            <strong style={{ color: '#0f172a' }}>
                              {app.personalReminderDeadline || 'No personal reminder set'}
                            </strong>
                            <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>(User Reminder)</span>
                          </div>
                        )}
                      </div>

                      <div>
                        <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block' }}>
                          Official Documented Deadline:
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.2rem' }}>
                          <Clock size={14} style={{ color: '#64748b' }} />
                          <span style={{ color: '#334155' }}>
                            {matchedSch?.deadlineInSource || 'Not stated in source'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Notes */}
                    <div>
                      <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block', marginBottom: '0.2rem' }}>
                        Personal Notes:
                      </span>
                      {isEditing ? (
                        <textarea
                          value={editNotes}
                          onChange={(e) => setEditNotes(e.target.value)}
                          rows={2}
                          className="form-control"
                          style={{ fontSize: '0.8rem' }}
                        />
                      ) : (
                        <p style={{ color: '#334155', fontStyle: app.personalNotes ? 'normal' : 'italic' }}>
                          {app.personalNotes || 'No notes added yet.'}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Inline Edit Buttons */}
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                    {isEditing ? (
                      <>
                        <button
                          onClick={() => setEditingId(null)}
                          className="btn btn-sm btn-outline"
                          style={{ fontSize: '0.8rem' }}
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => handleSaveInlineEdit(app.id)}
                          className="btn btn-sm btn-primary"
                          style={{ fontSize: '0.8rem' }}
                        >
                          <Save size={13} /> Save Updates
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => {
                          setEditingId(app.id);
                          setEditNotes(app.personalNotes || '');
                          setEditReminder(app.personalReminderDeadline || '');
                        }}
                        className="btn btn-sm btn-outline"
                        style={{ fontSize: '0.8rem', gap: '0.35rem' }}
                      >
                        <Edit3 size={12} /> Edit Notes &amp; Reminder
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Modal: Track New Scholarship */}
        {modalOpen && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(15, 23, 42, 0.4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 100,
              padding: '1rem'
            }}
          >
            <div className="card" style={{ maxWidth: '520px', width: '100%' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                Track New Scholarship
              </h3>
              <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '1.25rem' }}>
                Select an opportunity from the database to manage in your application pipeline.
              </p>

              <form onSubmit={handleAddApplication}>
                <div className="form-group">
                  <label className="form-label">Select Scholarship</label>
                  <select
                    value={selectedSchId}
                    onChange={(e) => setSelectedSchId(e.target.value)}
                    className="form-control"
                    required
                  >
                    <option value="">-- Choose an Opportunity --</option>
                    {allScholarships.map(s => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.category})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Application Status</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="form-control"
                  >
                    {STATUS_OPTIONS.map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Personal Reminder Deadline (Optional)
                    <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 400, display: 'block' }}>
                      Clearly distinguished as your personal reminder, not an official deadline.
                    </span>
                  </label>
                  <input
                    type="date"
                    value={newReminder}
                    onChange={(e) => setNewReminder(e.target.value)}
                    className="form-control"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Notes &amp; Document Checklist</label>
                  <textarea
                    value={newNotes}
                    onChange={(e) => setNewNotes(e.target.value)}
                    placeholder="e.g. Marks card collected; need income certificate from Tehsil..."
                    rows={3}
                    className="form-control"
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.25rem' }}>
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="btn btn-outline btn-sm"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary btn-sm">
                    Add to Pipeline
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
