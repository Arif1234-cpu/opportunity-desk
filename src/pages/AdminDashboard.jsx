import React, { useState, useEffect } from 'react';
import {
  Shield, Plus, Edit2, Trash2, CheckCircle2, XCircle, AlertTriangle,
  RotateCcw, Save, Calendar, Search, FileText, Check, ExternalLink,
  Layers, Lock
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { CycleStatusBadge } from '../components/CycleStatusBadge';

export function AdminDashboard({ onSelectScholarship }) {
  const { user, isAdmin } = useAuth();

  const [activeTab, setActiveTab] = useState('scholarships'); // 'scholarships' | 'cycles' | 'audit' | 'submissions'
  const [metrics, setMetrics] = useState(null);
  const [scholarships, setScholarships] = useState([]);
  const [auditIssues, setAuditIssues] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Modals
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingSch, setEditingSch] = useState(null);
  const [cycleModalOpen, setCycleModalOpen] = useState(false);
  const [cycleSch, setCycleSch] = useState(null);
  const [cycleYear, setCycleYear] = useState('2026-27');
  const [cycleStatus, setCycleStatus] = useState('Open');
  const [cycleDeadline, setCycleDeadline] = useState('');
  const [cycleNotes, setCycleNotes] = useState('');

  // Admin Setup state (if promoted or new)
  const [setupSecret, setSetupSecret] = useState('');
  const [setupEmail, setSetupEmail] = useState('');
  const [setupPassword, setSetupPassword] = useState('');
  const [setupName, setSetupName] = useState('');
  const [setupMsg, setSetupMsg] = useState('');

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [mRes, sRes, aRes, subRes] = await Promise.all([
        api.getAdminMetrics().catch(() => ({ success: false })),
        api.getScholarships({ includeTemplates: true }),
        api.getAdminAudit().catch(() => ({ success: false })),
        api.getSubmissions().catch(() => ({ success: false }))
      ]);

      if (mRes.success) setMetrics(mRes.metrics);
      if (sRes.success) setScholarships(sRes.scholarships);
      if (aRes.success) setAuditIssues(aRes.auditIssues);
      if (subRes.success) setSubmissions(subRes.submissions);
    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      loadAdminData();
    } else {
      setLoading(false);
    }
  }, [isAdmin]);

  const handleSaveScholarship = async (e) => {
    e.preventDefault();
    try {
      if (editingSch.isNew) {
        await api.createScholarship(editingSch);
      } else {
        await api.updateScholarship(editingSch.id, editingSch);
      }
      setEditModalOpen(false);
      loadAdminData();
    } catch (err) {
      alert('Save failed: ' + err.message);
    }
  };

  const handleDeleteScholarship = async (id) => {
    if (!confirm('Are you sure you want to archive this scholarship record?')) return;
    try {
      await api.deleteScholarship(id);
      loadAdminData();
    } catch (err) {
      alert('Failed to delete: ' + err.message);
    }
  };

  const handleAddCycle = async (e) => {
    e.preventDefault();
    if (!cycleSch) return;
    try {
      await api.addCycle(cycleSch.id, {
        cycleYear,
        status: cycleStatus,
        deadline: cycleDeadline || null,
        notes: cycleNotes,
        setAsCurrent: true
      });
      setCycleModalOpen(false);
      loadAdminData();
    } catch (err) {
      alert('Failed to add cycle: ' + err.message);
    }
  };

  const handleReviewSubmission = async (subId, status, createScholarship = false) => {
    try {
      await api.reviewSubmission(subId, { status, createScholarship });
      loadAdminData();
    } catch (err) {
      alert('Review action failed: ' + err.message);
    }
  };

  const handleQuickVerify = async (schId) => {
    try {
      await api.updateVerification(schId, {
        isCurrentCycleVerified: true,
        lastVerifiedDate: new Date().toISOString().split('T')[0]
      });
      loadAdminData();
    } catch (err) {
      alert('Verification update failed: ' + err.message);
    }
  };

  const handleAdminSetupSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.adminSetup(setupName, setupEmail, setupPassword, setupSecret);
      setSetupMsg(res.message || 'Administrator created successfully. Please login.');
    } catch (err) {
      setSetupMsg('Error: ' + err.message);
    }
  };

  if (!isAdmin) {
    return (
      <div className="container" style={{ padding: '3.5rem 0' }}>
        <div className="card" style={{ maxWidth: '580px', margin: '0 auto', textAlign: 'center', padding: '2.5rem' }}>
          <Lock size={40} style={{ color: '#2563eb', margin: '0 auto 1rem auto' }} />
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '0.5rem' }}>
            Administrator Access Required
          </h2>
          <p style={{ fontSize: '0.875rem', color: '#64748b', lineHeight: 1.6, marginBottom: '1.5rem' }}>
            This section is protected by server-side authorization. To test or administer OpportunityDesk, sign in with administrator credentials or configure the initial admin using the server setup secret.
          </p>

          <div
            style={{
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              padding: '1rem',
              textAlign: 'left',
              fontSize: '0.825rem',
              color: '#334155',
              marginBottom: '1.5rem'
            }}
          >
            <strong>Default Development Admin Credentials:</strong>
            <div style={{ marginTop: '0.25rem' }}>Email: <code>admin@opportunitydesk.edu</code></div>
            <div>Password: <code>AdminPass123!</code></div>
          </div>

          <details style={{ textAlign: 'left', fontSize: '0.85rem', color: '#475569' }}>
            <summary style={{ cursor: 'pointer', fontWeight: 600, color: '#2563eb', marginBottom: '0.75rem' }}>
              Create / Promote Admin via Secret Token
            </summary>
            <form onSubmit={handleAdminSetupSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  value={setupName}
                  onChange={(e) => setSetupName(e.target.value)}
                  placeholder="Administrator Name"
                  required
                  className="form-control"
                />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Email</label>
                <input
                  type="email"
                  value={setupEmail}
                  onChange={(e) => setSetupEmail(e.target.value)}
                  placeholder="admin@domain.com"
                  required
                  className="form-control"
                />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Password</label>
                <input
                  type="password"
                  value={setupPassword}
                  onChange={(e) => setSetupPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  required
                  className="form-control"
                />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">ADMIN_SETUP_SECRET Token</label>
                <input
                  type="password"
                  value={setupSecret}
                  onChange={(e) => setSetupSecret(e.target.value)}
                  placeholder="Found in server .env file"
                  required
                  className="form-control"
                />
              </div>
              <button type="submit" className="btn btn-primary btn-sm">
                Initialize Admin Account
              </button>
              {setupMsg && (
                <div style={{ fontSize: '0.8rem', color: setupMsg.includes('Error') ? '#dc2626' : '#16a34a' }}>
                  {setupMsg}
                </div>
              )}
            </form>
          </details>
        </div>
      </div>
    );
  }

  const filteredSch = scholarships.filter(s => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      s.name?.toLowerCase().includes(q) ||
      s.provider?.toLowerCase().includes(q) ||
      s.category?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="admin-page" style={{ padding: '2.5rem 0' }}>
      <div className="container">
        {/* Header */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', marginBottom: '2rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#7c3aed', fontWeight: 600, fontSize: '0.85rem', marginBottom: '0.25rem' }}>
              <Shield size={16} /> Server-Authorized Administration
            </div>
            <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a' }}>
              Admin Dashboard
            </h1>
          </div>

          <button
            onClick={() => {
              setEditingSch({
                isNew: true,
                name: '',
                provider: '',
                category: 'AMU-specific; merit-cum-need',
                awardType: 'scholarship_grant',
                institutionEligibility: 'Aligarh Muslim University',
                studyLevel: 'Undergraduate',
                academicYearRestriction: 'None',
                domicileGeography: 'Not specified',
                marksMeritRule: 'Minimum 60%',
                incomeNeedRule: 'Financial need',
                awardBenefit: 'To be determined',
                applicationMethod: 'Prescribed proforma through DSW',
                sourceCycle: '2026-27',
                currentStatus: 'Current cycle not verified',
                isCurrentCycleVerified: false,
                isHistorical: false
              });
              setEditModalOpen(true);
            }}
            className="btn btn-primary btn-sm"
            style={{ gap: '0.4rem' }}
          >
            <Plus size={15} /> Add New Scholarship
          </button>
        </div>

        {/* Real Metrics Bar */}
        {metrics && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '1rem',
              marginBottom: '2rem'
            }}
          >
            <div className="card">
              <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Total Documented</span>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a' }}>{metrics.totalScholarships}</div>
            </div>
            <div className="card">
              <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Officially Verified</span>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#16a34a' }}>{metrics.verifiedCount}</div>
            </div>
            <div className="card">
              <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Historical Records</span>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#475569' }}>{metrics.historicalCount}</div>
            </div>
            <div className="card">
              <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Qard-e-Hasna Loans</span>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#9333ea' }}>{metrics.loanCount}</div>
            </div>
            <div className="card">
              <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Pending Submissions</span>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#d97706' }}>{metrics.pendingSubmissions}</div>
            </div>
          </div>
        )}

        {/* Navigation Tabs */}
        <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.75rem', marginBottom: '1.5rem' }}>
          <button
            onClick={() => setActiveTab('scholarships')}
            className={`btn btn-sm ${activeTab === 'scholarships' ? 'btn-primary' : 'btn-outline'}`}
            style={{ borderRadius: '9999px' }}
          >
            Scholarship Directory ({scholarships.length})
          </button>
          <button
            onClick={() => setActiveTab('audit')}
            className={`btn btn-sm ${activeTab === 'audit' ? 'btn-primary' : 'btn-outline'}`}
            style={{ borderRadius: '9999px' }}
          >
            Data Quality Audit ({auditIssues.length})
          </button>
          <button
            onClick={() => setActiveTab('submissions')}
            className={`btn btn-sm ${activeTab === 'submissions' ? 'btn-primary' : 'btn-outline'}`}
            style={{ borderRadius: '9999px' }}
          >
            Community Submissions ({submissions.length})
          </button>
        </div>

        {/* Tab 1: Scholarship Records Management */}
        {activeTab === 'scholarships' && (
          <div>
            <div style={{ marginBottom: '1rem', maxWidth: '380px' }}>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search scholarships in table..."
                className="form-control"
                style={{ fontSize: '0.85rem' }}
              />
            </div>

            <div style={{ overflowX: 'auto', backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem', textAlign: 'left' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569' }}>
                    <th style={{ padding: '0.75rem 1rem' }}>Opportunity</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Category</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Award Type</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Cycle &amp; Status</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Verification</th>
                    <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSch.map(s => (
                    <tr key={s.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '0.75rem 1rem', maxWidth: '280px' }}>
                        <strong
                          onClick={() => onSelectScholarship(s.id)}
                          style={{ color: '#0f172a', cursor: 'pointer', display: 'block' }}
                        >
                          {s.name}
                        </strong>
                        <span style={{ fontSize: '0.75rem', color: '#64748b' }}>{s.provider}</span>
                      </td>

                      <td style={{ padding: '0.75rem 1rem' }}>
                        <span className="badge badge-category" style={{ fontSize: '0.7rem' }}>
                          {s.category}
                        </span>
                      </td>

                      <td style={{ padding: '0.75rem 1rem' }}>
                        {s.awardType === 'qard_e_hasna_loan' ? (
                          <span className="badge badge-loan">Qard Loan</span>
                        ) : (
                          <span style={{ color: '#166534', fontWeight: 500 }}>Grant</span>
                        )}
                      </td>

                      <td style={{ padding: '0.75rem 1rem' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                          <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Cycle: {s.sourceCycle}</span>
                          <CycleStatusBadge status={s.currentStatus} isVerified={s.isCurrentCycleVerified} />
                        </div>
                      </td>

                      <td style={{ padding: '0.75rem 1rem' }}>
                        {s.isCurrentCycleVerified ? (
                          <span style={{ color: '#16a34a', display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.785rem' }}>
                            <Check size={14} /> Verified
                          </span>
                        ) : (
                          <button
                            onClick={() => handleQuickVerify(s.id)}
                            className="btn btn-sm btn-outline"
                            style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem' }}
                          >
                            Mark Verified
                          </button>
                        )}
                      </td>

                      <td style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.35rem' }}>
                          <button
                            onClick={() => {
                              setCycleSch(s);
                              setCycleModalOpen(true);
                            }}
                            className="btn btn-sm btn-outline"
                            title="Add Application Cycle"
                            style={{ fontSize: '0.75rem', padding: '0.25rem 0.45rem' }}
                          >
                            <Calendar size={13} />
                          </button>

                          <button
                            onClick={() => {
                              setEditingSch(s);
                              setEditModalOpen(true);
                            }}
                            className="btn btn-sm btn-outline"
                            title="Edit Record"
                            style={{ fontSize: '0.75rem', padding: '0.25rem 0.45rem' }}
                          >
                            <Edit2 size={13} />
                          </button>

                          <button
                            onClick={() => handleDeleteScholarship(s.id)}
                            className="btn btn-sm btn-outline"
                            title="Archive"
                            style={{ color: '#dc2626', borderColor: '#fca5a5', fontSize: '0.75rem', padding: '0.25rem 0.45rem' }}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 2: Data Quality Audit */}
        {activeTab === 'audit' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <p style={{ fontSize: '0.875rem', color: '#64748b' }}>
              The audit engine scans for records requiring official cycle confirmation, missing amount fields, unverified URLs, or historical notices.
            </p>

            {auditIssues.map(issue => (
              <div key={issue.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <strong style={{ fontSize: '0.95rem', color: '#0f172a' }}>{issue.name}</strong>
                    <div style={{ fontSize: '0.785rem', color: '#64748b' }}>{issue.category} • Status: {issue.currentStatus}</div>
                  </div>

                  <button
                    onClick={() => handleQuickVerify(issue.id)}
                    className="btn btn-sm btn-outline"
                    style={{ fontSize: '0.75rem' }}
                  >
                    Confirm Current Cycle Verified
                  </button>
                </div>

                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.3rem', marginTop: '0.35rem' }}>
                  {issue.issues.map((msg, idx) => (
                    <li key={idx} style={{ fontSize: '0.8rem', color: '#b45309', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <AlertTriangle size={13} style={{ flexShrink: 0 }} />
                      <span>{msg}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        {/* Tab 3: Community Submissions */}
        {activeTab === 'submissions' && (
          <div>
            <p style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '1rem' }}>
              Opportunities submitted by students awaiting administrative review before publication in directory.
            </p>

            {submissions.length === 0 ? (
              <div className="empty-state">
                <h3>No student submissions pending</h3>
                <p>New submissions entered by students will appear here for review.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {submissions.map(sub => (
                  <div key={sub.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <h4 style={{ fontSize: '1rem', fontWeight: 600 }}>{sub.name}</h4>
                      <p style={{ fontSize: '0.825rem', color: '#64748b' }}>
                        Provider: {sub.provider} • Submitted By: {sub.submittedByEmail}
                      </p>
                      {sub.officialUrl && (
                        <a href={sub.officialUrl} target="_blank" rel="noreferrer" style={{ fontSize: '0.8rem' }}>
                          View Submitted Link <ExternalLink size={12} />
                        </a>
                      )}
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        onClick={() => handleReviewSubmission(sub.id, 'approved', true)}
                        className="btn btn-sm btn-primary"
                        style={{ fontSize: '0.8rem' }}
                      >
                        Approve &amp; Add to Catalog
                      </button>
                      <button
                        onClick={() => handleReviewSubmission(sub.id, 'rejected')}
                        className="btn btn-sm btn-outline"
                        style={{ fontSize: '0.8rem', color: '#dc2626' }}
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Modal: Edit Scholarship */}
        {editModalOpen && editingSch && (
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
              padding: '1.5rem'
            }}
          >
            <div className="card" style={{ maxWidth: '640px', width: '100%', maxHeight: '90vh', overflowY: 'auto' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '1rem' }}>
                {editingSch.isNew ? 'Create New Scholarship Record' : `Edit: ${editingSch.name}`}
              </h3>

              <form onSubmit={handleSaveScholarship} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Scholarship / Opportunity Name</label>
                  <input
                    type="text"
                    value={editingSch.name}
                    onChange={(e) => setEditingSch({ ...editingSch, name: e.target.value })}
                    required
                    className="form-control"
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Provider / Donor</label>
                  <input
                    type="text"
                    value={editingSch.provider}
                    onChange={(e) => setEditingSch({ ...editingSch, provider: e.target.value })}
                    required
                    className="form-control"
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Category</label>
                    <input
                      type="text"
                      value={editingSch.category}
                      onChange={(e) => setEditingSch({ ...editingSch, category: e.target.value })}
                      className="form-control"
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Award Type</label>
                    <select
                      value={editingSch.awardType}
                      onChange={(e) => setEditingSch({ ...editingSch, awardType: e.target.value })}
                      className="form-control"
                    >
                      <option value="scholarship_grant">Scholarship / Grant (Non-repayable)</option>
                      <option value="qard_e_hasna_loan">Qard-e-Hasna (Repayable Loan)</option>
                    </select>
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Award Benefit &amp; Amount</label>
                  <input
                    type="text"
                    value={editingSch.awardBenefit || ''}
                    onChange={(e) => setEditingSch({ ...editingSch, awardBenefit: e.target.value })}
                    placeholder="e.g. ₹10,000 / year or amount not specified"
                    className="form-control"
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Application Cycle Status</label>
                  <select
                    value={editingSch.currentStatus}
                    onChange={(e) => setEditingSch({ ...editingSch, currentStatus: e.target.value })}
                    className="form-control"
                  >
                    <option value="Open">Open</option>
                    <option value="Closed">Closed / Deadline Passed</option>
                    <option value="Not announced">Not announced</option>
                    <option value="Current cycle not verified">Current cycle not verified</option>
                    <option value="Historical cycle; current availability unknown">Historical</option>
                  </select>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Official Portal URL</label>
                  <input
                    type="url"
                    value={editingSch.officialUrl || ''}
                    onChange={(e) => setEditingSch({ ...editingSch, officialUrl: e.target.value })}
                    placeholder="https://..."
                    className="form-control"
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Data Quality &amp; Action Notes</label>
                  <textarea
                    value={editingSch.dataQualityNextAction || ''}
                    onChange={(e) => setEditingSch({ ...editingSch, dataQualityNextAction: e.target.value })}
                    rows={2}
                    className="form-control"
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1rem' }}>
                  <button type="button" onClick={() => setEditModalOpen(false)} className="btn btn-outline btn-sm">
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary btn-sm">
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Add New Academic Year Cycle */}
        {cycleModalOpen && cycleSch && (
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
              padding: '1.5rem'
            }}
          >
            <div className="card" style={{ maxWidth: '480px', width: '100%' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.4rem' }}>
                Add Application Cycle
              </h3>
              <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '1.25rem' }}>
                Create a distinct academic session cycle for <strong>{cycleSch.name}</strong>. Never reuse past deadlines.
              </p>

              <form onSubmit={handleAddCycle} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Academic Cycle Year</label>
                  <input
                    type="text"
                    value={cycleYear}
                    onChange={(e) => setCycleYear(e.target.value)}
                    placeholder="e.g. 2026-27 or 2027-28"
                    required
                    className="form-control"
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Cycle Status</label>
                  <select
                    value={cycleStatus}
                    onChange={(e) => setCycleStatus(e.target.value)}
                    className="form-control"
                  >
                    <option value="Open">Open (Evidence Verified)</option>
                    <option value="Upcoming">Upcoming / Not Yet Open</option>
                    <option value="Not announced">Not Announced</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Cycle Application Deadline</label>
                  <input
                    type="text"
                    value={cycleDeadline}
                    onChange={(e) => setCycleDeadline(e.target.value)}
                    placeholder="e.g. 15 Nov 2026"
                    className="form-control"
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Cycle Verification Notes</label>
                  <textarea
                    value={cycleNotes}
                    onChange={(e) => setCycleNotes(e.target.value)}
                    placeholder="Reference circular number, DSW notice date, etc."
                    rows={2}
                    className="form-control"
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1rem' }}>
                  <button type="button" onClick={() => setCycleModalOpen(false)} className="btn btn-outline btn-sm">
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary btn-sm">
                    Add Cycle &amp; Update Status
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
