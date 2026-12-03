import React, { useState, useEffect } from 'react';
import {
  ArrowLeft, Bookmark, ExternalLink, ShieldCheck, AlertTriangle, Calendar,
  Building2, IndianRupee, GraduationCap, MapPin, FileText, CheckCircle2,
  Clock, Share2, Layers, HelpCircle, Check, Globe, RefreshCw, Send, AlertCircle
} from 'lucide-react';
import { api } from '../services/api';
import { CycleStatusBadge } from '../components/CycleStatusBadge';
import { useAuth } from '../context/AuthContext';

export function ScholarshipDetail({ scholarshipId, onBack, onNavigate }) {
  const [scholarship, setScholarship] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [trackModalOpen, setTrackModalOpen] = useState(false);
  const [trackStatus, setTrackStatus] = useState('Interested');
  const [trackNotes, setTrackNotes] = useState('');
  const [personalReminderDate, setPersonalReminderDate] = useState('');
  const [trackSuccess, setTrackSuccess] = useState(false);

  // Live Portal Bulletin State
  const [portalBulletin, setPortalBulletin] = useState(null);
  const [loadingBulletin, setLoadingBulletin] = useState(false);
  const [showBulletin, setShowBulletin] = useState(false);

  const { isScholarshipSaved, toggleSaveScholarship, user } = useAuth();

  useEffect(() => {
    async function loadDetail() {
      setLoading(true);
      try {
        const res = await api.getScholarshipById(scholarshipId);
        if (res.success && res.scholarship) {
          setScholarship(res.scholarship);
        } else {
          setError('Scholarship record not found.');
        }
      } catch (err) {
        setError(err.message || 'Error fetching scholarship details.');
      } finally {
        setLoading(false);
      }
    }
    if (scholarshipId) loadDetail();
  }, [scholarshipId]);

  const handleFetchBulletin = async () => {
    if (portalBulletin) {
      setShowBulletin(!showBulletin);
      return;
    }
    setLoadingBulletin(true);
    try {
      const data = await api.getPortalStatus(scholarship.id);
      if (data.success && data.bulletin) {
        setPortalBulletin(data.bulletin);
        setShowBulletin(true);
      }
    } catch (err) {
      console.error('Error fetching portal bulletin:', err);
    } finally {
      setLoadingBulletin(false);
    }
  };

  const handleTrackSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      alert('Please sign in or register to track applications in your account.');
      onNavigate('login');
      return;
    }

    try {
      await api.createApplication({
        scholarshipId: scholarship.id,
        scholarshipName: scholarship.name,
        status: trackStatus,
        personalNotes: trackNotes,
        personalReminderDeadline: personalReminderDate || null
      });
      setTrackSuccess(true);
      setTimeout(() => {
        setTrackSuccess(false);
        setTrackModalOpen(false);
      }, 1500);
    } catch (err) {
      alert('Failed to save to application tracker: ' + err.message);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '4rem 0', textAlign: 'center', color: '#64748b' }}>
        Loading scholarship details...
      </div>
    );
  }

  if (error || !scholarship) {
    return (
      <div className="container" style={{ padding: '4rem 0' }}>
        <button onClick={onBack} className="btn btn-outline btn-sm" style={{ marginBottom: '1.5rem' }}>
          <ArrowLeft size={14} /> Back to Directory
        </button>
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <AlertTriangle size={36} style={{ color: '#dc2626', margin: '0 auto 1rem auto' }} />
          <h3>Scholarship Not Found</h3>
          <p style={{ color: '#64748b' }}>{error || 'Unable to load record.'}</p>
        </div>
      </div>
    );
  }

  const isSaved = isScholarshipSaved(scholarship.id);
  const isLoan = scholarship.awardType === 'qard_e_hasna_loan';
  const subType = scholarship.submissionType || (scholarship.officialUrl ? 'online_portal' : 'offline_physical');

  return (
    <div className="detail-page" style={{ padding: '2.5rem 0' }}>
      <div className="container" style={{ maxWidth: '1000px' }}>
        {/* Navigation Breadcrumb */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
          <button onClick={onBack} className="btn btn-outline btn-sm">
            <ArrowLeft size={14} /> Back to Directory
          </button>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              onClick={() => toggleSaveScholarship(scholarship.id)}
              className="btn btn-sm btn-outline"
              style={{
                color: isSaved ? '#2563eb' : '#475569',
                borderColor: isSaved ? '#93c5fd' : '#cbd5e1',
                backgroundColor: isSaved ? '#eff6ff' : '#ffffff'
              }}
            >
              <Bookmark size={14} fill={isSaved ? '#2563eb' : 'none'} />
              {isSaved ? 'Saved to Shortlist' : 'Save Scholarship'}
            </button>

            <button
              onClick={() => setTrackModalOpen(true)}
              className="btn btn-sm btn-primary"
            >
              Track Application
            </button>
          </div>
        </div>

        {/* Loan vs Grant Alert Banner if Qard-e-Hasna */}
        {isLoan && (
          <aside
            style={{
              backgroundColor: '#faf5ff',
              border: '1px solid #e9d5ff',
              borderRadius: '8px',
              padding: '0.85rem 1.25rem',
              marginBottom: '1.5rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem'
            }}
          >
            <Layers size={18} style={{ color: '#7c3aed', flexShrink: 0 }} />
            <div style={{ fontSize: '0.85rem', color: '#581c87' }}>
              <strong>Important Classification:</strong> This opportunity is a <strong>Qard-e-Hasna (interest-free repayable loan)</strong>, not a non-repayable grant. The beneficiary is expected to return the principal amount in easy installments once gainfully employed.
            </div>
          </aside>
        )}

        {/* Header Hero Card */}
        <div className="card" style={{ marginBottom: '1.75rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center', marginBottom: '0.75rem' }}>
            <span className="badge badge-category">{scholarship.category}</span>
            <CycleStatusBadge status={scholarship.currentStatus} timelineWindow={scholarship.timelineWindow} />
            
            {/* Submission Mode Tag */}
            {subType === 'online_portal' && (
              <span className="badge" style={{ backgroundColor: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe' }}>
                <Globe size={12} />
                Online Application Portal
              </span>
            )}
            {subType === 'offline_physical' && (
              <span className="badge" style={{ backgroundColor: '#fffbeb', color: '#b45309', border: '1px solid #fde68a' }}>
                <MapPin size={12} />
                Offline Physical Form
              </span>
            )}
            {subType === 'google_form_notice' && (
              <span className="badge" style={{ backgroundColor: '#fdf4ff', color: '#86198f', border: '1px solid #f5d0fe' }}>
                <FileText size={12} />
                Circular &amp; Google Form
              </span>
            )}
            {subType === 'offline_postal' && (
              <span className="badge" style={{ backgroundColor: '#f0fdfa', color: '#0f766e', border: '1px solid #99f6e4' }}>
                <Send size={12} />
                Offline Proforma (By Speed Post)
              </span>
            )}

            <span className="badge" style={{ backgroundColor: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1' }}>
              {scholarship.cycleType || 'Annual Recurring Scheme'}
            </span>
          </div>

          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a', lineHeight: 1.3, marginBottom: '0.5rem' }}>
            {scholarship.name}
          </h1>

          <p style={{ fontSize: '0.95rem', color: '#475569', display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '1.25rem' }}>
            <Building2 size={16} style={{ color: '#2563eb' }} />
            <span>Administered by: <strong>{scholarship.provider}</strong></span>
          </p>

          {/* Key Metrics Ribbon */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '1rem',
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              padding: '1rem 1.25rem'
            }}
          >
            <div>
              <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block' }}>Benefit / Award</span>
              <strong style={{ fontSize: '0.95rem', color: '#0f172a' }}>
                {scholarship.awardBenefit || 'Tuition and academic grant assistance'}
              </strong>
            </div>

            <div>
              <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block' }}>Typical Application Window</span>
              <strong style={{ fontSize: '0.95rem', color: '#0f172a' }}>
                {scholarship.timelineWindow || scholarship.deadlineInSource || 'Annual Academic Cycle'}
              </strong>
              <span style={{ fontSize: '0.725rem', color: '#64748b', display: 'block', marginTop: '2px' }}>
                {scholarship.cycleType || 'Recurring Annual Intake'}
              </span>
            </div>

            <div>
              <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block' }}>Submission Mode</span>
              <strong style={{ fontSize: '0.95rem', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                {subType === 'online_portal' && <Globe size={14} style={{ color: '#2563eb' }} />}
                {subType === 'offline_physical' && <MapPin size={14} style={{ color: '#b45309' }} />}
                {subType === 'google_form_notice' && <FileText size={14} style={{ color: '#86198f' }} />}
                {subType === 'offline_postal' && <Send size={14} style={{ color: '#0f766e' }} />}
                <span>{scholarship.submissionModeLabel || (subType === 'online_portal' ? 'Online Portal' : 'Offline Form')}</span>
              </strong>
            </div>
          </div>
        </div>

        {/* Two-Column Detail Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '1.75rem', alignItems: 'start' }}>
          {/* Main Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

            {/* Typical Application Process & Stages */}
            {scholarship.keyMilestones && scholarship.keyMilestones.length > 0 && (
              <section className="card" style={{ borderLeft: '4px solid #2563eb' }}>
                <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <Calendar size={18} style={{ color: '#2563eb' }} />
                  Typical Application Process &amp; Stages
                </h2>
                <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '1rem' }}>
                  General sequence of milestones observed across annual cycles. Actual session dates follow provider and state notification circulars.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {scholarship.keyMilestones.map((m, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0.65rem 0.85rem',
                        backgroundColor: idx % 2 === 0 ? '#f8fafc' : '#ffffff',
                        border: '1px solid #f1f5f9',
                        borderRadius: '6px',
                        fontSize: '0.85rem'
                      }}
                    >
                      <span style={{ color: '#334155', fontWeight: 500 }}>{m.title}</span>
                      <strong style={{ color: '#0f172a', backgroundColor: '#eff6ff', padding: '0.2rem 0.5rem', borderRadius: '4px', border: '1px solid #bfdbfe' }}>
                        {m.date}
                      </strong>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Mandatory Pre-requisites Callout */}
            {scholarship.prerequisites && (
              <div
                style={{
                  backgroundColor: '#f0fdf4',
                  border: '1px solid #bbf7d0',
                  borderRadius: '8px',
                  padding: '0.85rem 1.15rem',
                  fontSize: '0.85rem',
                  color: '#166534',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.65rem'
                }}
              >
                <CheckCircle2 size={18} style={{ color: '#16a34a', flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <strong style={{ display: 'block', marginBottom: '0.2rem' }}>Mandatory Application Pre-requisites:</strong>
                  <span>{scholarship.prerequisites}</span>
                </div>
              </div>
            )}

            {/* Eligibility Requirements Section */}
            <section className="card">
              <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <GraduationCap size={18} style={{ color: '#2563eb' }} />
                Eligibility Guidelines &amp; Criteria
              </h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.875rem' }}>
                <div>
                  <strong style={{ color: '#334155', display: 'block', marginBottom: '0.2rem' }}>Institution Eligibility:</strong>
                  <p style={{ color: '#0f172a', backgroundColor: '#f8fafc', padding: '0.5rem 0.75rem', borderRadius: '6px' }}>
                    {scholarship.institutionEligibility || 'Open across eligible recognized institutions.'}
                  </p>
                </div>

                <div>
                  <strong style={{ color: '#334155', display: 'block', marginBottom: '0.2rem' }}>Eligible Courses &amp; Study Level:</strong>
                  <p style={{ color: '#0f172a', backgroundColor: '#f8fafc', padding: '0.5rem 0.75rem', borderRadius: '6px' }}>
                    {scholarship.studyLevel || 'All regular courses eligible.'}
                  </p>
                </div>

                <div>
                  <strong style={{ color: '#334155', display: 'block', marginBottom: '0.2rem' }}>Eligible Academic Years:</strong>
                  <p style={{ color: '#0f172a', backgroundColor: '#f8fafc', padding: '0.5rem 0.75rem', borderRadius: '6px' }}>
                    {scholarship.academicYearRestriction || 'Open to all academic years of the program.'}
                  </p>
                </div>

                <div>
                  <strong style={{ color: '#334155', display: 'block', marginBottom: '0.2rem' }}>Academic Performance / Marks Threshold:</strong>
                  <p style={{ color: '#0f172a', backgroundColor: '#f8fafc', padding: '0.5rem 0.75rem', borderRadius: '6px' }}>
                    {scholarship.marksMeritRule || 'Satisfactory academic performance in qualifying exam.'}
                  </p>
                </div>

                <div>
                  <strong style={{ color: '#334155', display: 'block', marginBottom: '0.2rem' }}>Family Income Ceiling:</strong>
                  <p style={{ color: '#0f172a', backgroundColor: '#f8fafc', padding: '0.5rem 0.75rem', borderRadius: '6px' }}>
                    {scholarship.incomeNeedRule || 'Demonstrated financial need.'}
                  </p>
                </div>

                <div>
                  <strong style={{ color: '#334155', display: 'block', marginBottom: '0.2rem' }}>Domicile / State Requirements:</strong>
                  <p style={{ color: '#0f172a', backgroundColor: '#f8fafc', padding: '0.5rem 0.75rem', borderRadius: '6px' }}>
                    {scholarship.domicileGeography || 'Open to all eligible resident students.'}
                  </p>
                </div>

                {scholarship.otherCriteriaExclusions && (
                  <div>
                    <strong style={{ color: '#334155', display: 'block', marginBottom: '0.2rem' }}>Special Rules &amp; Conditions:</strong>
                    <p style={{ color: '#0f172a', backgroundColor: '#f8fafc', padding: '0.5rem 0.75rem', borderRadius: '6px', lineHeight: 1.5 }}>
                      {scholarship.otherCriteriaExclusions}
                    </p>
                  </div>
                )}
              </div>
            </section>

            {/* Application Procedure & Submission Method Section */}
            <section className="card">
              <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <FileText size={18} style={{ color: '#2563eb' }} />
                Application Procedure &amp; Submission Mode
              </h2>

              <p style={{ fontSize: '0.9rem', color: '#334155', lineHeight: 1.6, marginBottom: '1.25rem' }}>
                {scholarship.applicationMethod || 'Submit application proforma with required attested marksheets and income certificate through the institution authority.'}
              </p>

              {/* Case 1: Online Application Portal */}
              {subType === 'online_portal' && scholarship.officialUrl && (
                <div style={{ backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '8px', padding: '1rem 1.25rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <Globe size={18} style={{ color: '#2563eb' }} />
                    <strong style={{ color: '#1e40af', fontSize: '0.95rem' }}>Official Online Application Portal</strong>
                  </div>
                  <p style={{ fontSize: '0.85rem', color: '#1e3a8a', marginBottom: '1rem', lineHeight: 1.5 }}>
                    Applications for this scheme are submitted directly on the official online portal. Verify all guidelines and complete your registration before the active deadline.
                  </p>
                  <a
                    href={scholarship.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary btn-sm"
                    style={{ gap: '0.4rem' }}
                  >
                    Open Official Application Portal
                    <ExternalLink size={13} />
                  </a>
                </div>
              )}

              {/* Case 2: Offline Physical Submission (e.g. MSUS, DSW) */}
              {subType === 'offline_physical' && (
                <div style={{ backgroundColor: '#fffbeb', border: '1px solid #fde68a', borderRadius: '8px', padding: '1.15rem 1.25rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <MapPin size={18} style={{ color: '#b45309' }} />
                    <strong style={{ color: '#92400e', fontSize: '0.95rem' }}>
                      In-Person Physical Submission (No Online Portal)
                    </strong>
                  </div>
                  <p style={{ fontSize: '0.85rem', color: '#78350f', marginBottom: '0.85rem', lineHeight: 1.5 }}>
                    This scholarship does <strong>not</strong> operate through an online web portal. Application forms must be collected and delivered physically in person.
                  </p>

                  <div style={{ backgroundColor: '#ffffff', border: '1px solid #fef3c7', borderRadius: '6px', padding: '0.75rem 1rem', fontSize: '0.85rem', color: '#451a03', marginBottom: '0.85rem' }}>
                    <strong>Office / Collection Desk:</strong> {scholarship.submissionInstructions?.office || 'MSUS Office, Sultan Jahan Coaching Centre, Shamshad Market, Aligarh'}
                    {scholarship.submissionInstructions?.officeContact && (
                      <div style={{ fontSize: '0.75rem', color: '#78350f', marginTop: '0.2rem' }}>
                        {scholarship.submissionInstructions.officeContact}
                      </div>
                    )}
                  </div>

                  {scholarship.submissionInstructions?.documentsRequired && (
                    <div style={{ fontSize: '0.825rem', color: '#78350f' }}>
                      <strong>Required Documents to Bring in Person:</strong>
                      <ul style={{ paddingLeft: '1.25rem', marginTop: '0.35rem', marginBottom: 0 }}>
                        {scholarship.submissionInstructions.documentsRequired.map((doc, idx) => (
                          <li key={idx} style={{ marginBottom: '0.25rem' }}>{doc}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* Case 3: Official Circular & Google Form (e.g. AMU Alumni Affairs) */}
              {subType === 'google_form_notice' && (
                <div style={{ backgroundColor: '#fdf4ff', border: '1px solid #f5d0fe', borderRadius: '8px', padding: '1.15rem 1.25rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <FileText size={18} style={{ color: '#86198f' }} />
                    <strong style={{ color: '#701a75', fontSize: '0.95rem' }}>
                      Issued via Official University Circular &amp; Google Form
                    </strong>
                  </div>
                  <p style={{ fontSize: '0.85rem', color: '#701a75', marginBottom: '0.85rem', lineHeight: 1.5 }}>
                    No standalone static web portal is used for this scholarship. Instead, the Alumni Affairs Committee / University Department releases an official notification circular along with a dedicated Google Form link each academic session.
                  </p>

                  <div style={{ backgroundColor: '#ffffff', border: '1px solid #fae8ff', borderRadius: '6px', padding: '0.75rem 1rem', fontSize: '0.85rem', color: '#4a044e' }}>
                    <strong>Office:</strong> {scholarship.submissionInstructions?.office || 'Alumni Affairs Committee Office, AMU Aligarh'}
                    <div style={{ fontSize: '0.8rem', color: '#86198f', marginTop: '0.35rem' }}>
                      {scholarship.submissionInstructions?.noticeNote || 'Watch university circulars and the Alumni Affairs notice board during the opening of the academic session.'}
                    </div>
                  </div>
                </div>
              )}

              {/* Case 4: Offline Postal Proforma (e.g. Sitaram Jindal) */}
              {subType === 'offline_postal' && (
                <div style={{ backgroundColor: '#f0fdfa', border: '1px solid #99f6e4', borderRadius: '8px', padding: '1.15rem 1.25rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <Send size={18} style={{ color: '#0f766e' }} />
                    <strong style={{ color: '#115e59', fontSize: '0.95rem' }}>
                      Download Proforma &amp; Submit by Speed Post
                    </strong>
                  </div>
                  <p style={{ fontSize: '0.85rem', color: '#134e4a', marginBottom: '1rem', lineHeight: 1.5 }}>
                    Download the official application proforma, get it certified and sealed by your College Principal or Registrar, and send the physical hardcopy with attested certificates via Speed Post to the foundation office in Bangalore.
                  </p>
                  {scholarship.officialUrl && (
                    <a
                      href={scholarship.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-sm"
                      style={{ backgroundColor: '#0f766e', color: '#ffffff', gap: '0.4rem' }}
                    >
                      Download Application Form Proforma
                      <ExternalLink size={13} />
                    </a>
                  )}
                </div>
              )}
            </section>
          </div>

          {/* Right Sidebar: Source Citations & Verification */}
          <aside style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            
            {/* Live Portal Bulletin & Verification Updates Card */}
            <div className="card" style={{ borderTop: '3px solid #2563eb' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <ShieldCheck size={16} style={{ color: '#2563eb' }} />
                  Live Portal Intelligence
                </h3>
                <button
                  onClick={handleFetchBulletin}
                  className="btn btn-sm btn-outline"
                  style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem', gap: '0.3rem' }}
                  title="Check live updates from portal database"
                >
                  <RefreshCw size={12} className={loadingBulletin ? 'spin' : ''} />
                  {showBulletin ? 'Hide' : 'Check Bulletin'}
                </button>
              </div>

              <div style={{ fontSize: '0.825rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <div>
                  <span style={{ color: '#64748b', display: 'block' }}>Verification Authority:</span>
                  <strong style={{ color: '#0f172a' }}>{scholarship.evidenceType || 'Official Scheme Guidelines'}</strong>
                </div>

                <div>
                  <span style={{ color: '#64748b', display: 'block' }}>Scheme Recurrence:</span>
                  <strong style={{ color: '#2563eb' }}>{scholarship.cycleType || 'Annual Recurring Scheme'}</strong>
                </div>

                <div>
                  <span style={{ color: '#64748b', display: 'block' }}>Typical Application Window:</span>
                  <strong style={{ color: '#0f172a' }}>{scholarship.timelineWindow || scholarship.deadlineInSource || 'Annual Cycle'}</strong>
                </div>

                {scholarship.lastVerifiedDate && (
                  <div>
                    <span style={{ color: '#64748b', display: 'block' }}>Last Verification Date:</span>
                    <strong style={{ color: '#0f172a' }}>{scholarship.lastVerifiedDate}</strong>
                  </div>
                )}

                {/* Expanded Live Bulletin Alerts */}
                {showBulletin && portalBulletin && (
                  <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '0.75rem', marginTop: '0.25rem' }}>
                    <span style={{ color: '#0f172a', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                      {portalBulletin.portalName}
                    </span>
                    <div style={{ backgroundColor: '#eff6ff', borderRadius: '6px', padding: '0.65rem', border: '1px solid #bfdbfe' }}>
                      <ul style={{ paddingLeft: '1.15rem', margin: 0, fontSize: '0.775rem', color: '#1e40af', lineHeight: 1.5 }}>
                        {portalBulletin.bulletinAlerts.map((alert, i) => (
                          <li key={i} style={{ marginBottom: '0.25rem' }}>{alert}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '0.65rem' }}>
                  <span style={{ color: '#64748b', display: 'block', marginBottom: '0.2rem' }}>
                    Student Guidance:
                  </span>
                  <div style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '6px', padding: '0.5rem 0.65rem', color: '#334155', lineHeight: 1.45 }}>
                    {scholarship.dataQualityNextAction || 'Check official guidelines during the active seasonal window.'}
                  </div>
                </div>
              </div>
            </div>

            {/* Check Eligibility CTA Box */}
            <div className="card" style={{ backgroundColor: '#eff6ff', borderColor: '#bfdbfe' }}>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#1e40af', marginBottom: '0.4rem' }}>
                Test Your Eligibility
              </h3>
              <p style={{ fontSize: '0.825rem', color: '#1e3a8a', lineHeight: 1.5, marginBottom: '0.85rem' }}>
                Evaluate your degree branch, year of study, marks, and family income against these requirements.
              </p>
              <button
                onClick={() => onNavigate('eligibility')}
                className="btn btn-primary btn-sm"
                style={{ width: '100%' }}
              >
                Run Matcher
              </button>
            </div>
          </aside>
        </div>

        {/* Modal: Track Application */}
        {trackModalOpen && (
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
            <div className="card" style={{ maxWidth: '480px', width: '100%', position: 'relative' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                Track This Opportunity
              </h3>
              <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '1.25rem' }}>
                Add <strong>{scholarship.name}</strong> to your personal application tracker.
              </p>

              {trackSuccess ? (
                <div style={{ textAlign: 'center', padding: '1.5rem', color: '#16a34a' }}>
                  <CheckCircle2 size={36} style={{ margin: '0 auto 0.5rem auto' }} />
                  <p style={{ fontWeight: 600 }}>Saved to your application tracker!</p>
                </div>
              ) : (
                <form onSubmit={handleTrackSubmit}>
                  <div className="form-group">
                    <label className="form-label">Application Status</label>
                    <select
                      value={trackStatus}
                      onChange={(e) => setTrackStatus(e.target.value)}
                      className="form-control"
                    >
                      <option value="Interested">Interested</option>
                      <option value="Preparing documents">Preparing documents</option>
                      <option value="Applied">Applied</option>
                      <option value="Selected">Selected</option>
                      <option value="Not selected">Not selected</option>
                      <option value="Withdrawn">Withdrawn</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Personal Reminder Deadline (Optional)</label>
                    <input
                      type="date"
                      value={personalReminderDate}
                      onChange={(e) => setPersonalReminderDate(e.target.value)}
                      className="form-control"
                    />
                    <small style={{ color: '#64748b', fontSize: '0.75rem', marginTop: '0.2rem', display: 'block' }}>
                      This is your personal target date, distinct from the official closing date.
                    </small>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Personal Notes</label>
                    <textarea
                      value={trackNotes}
                      onChange={(e) => setTrackNotes(e.target.value)}
                      rows={3}
                      className="form-control"
                      placeholder="e.g. Need to collect income certificate from Tehsil; submitted printout to AMU DSW on 10 Oct..."
                    />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
                    <button
                      type="button"
                      onClick={() => setTrackModalOpen(false)}
                      className="btn btn-outline btn-sm"
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary btn-sm">
                      Save to My Applications
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
