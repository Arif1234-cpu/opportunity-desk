import React, { useState, useEffect } from 'react';
import {
  Sparkles, CheckCircle2, AlertTriangle, XCircle, ChevronDown, ChevronUp,
  RotateCcw, Save, Bookmark, ExternalLink, HelpCircle, Layers, Building2, User
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { CycleStatusBadge } from '../components/CycleStatusBadge';

export function EligibilityMatching({ onSelectScholarship }) {
  const { user, updateProfile, isScholarshipSaved, toggleSaveScholarship } = useAuth();

  // Student Profile State
  const [profile, setProfile] = useState({
    institution: 'Aligarh Muslim University',
    state: 'Uttar Pradesh',
    course: 'B.Tech',
    branch: 'Computer Engineering',
    yearOfStudy: '3rd Year',
    marksPercent: 80,
    annualIncome: 250000,
    gender: 'Male',
    socialCategory: 'General',
    parentOccupation: '',
    otherScholarshipMonthly: 0
  });

  const [activeTab, setActiveTab] = useState('potential'); // 'potential' | 'checking' | 'failed'
  const [matchingResults, setMatchingResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [expandedItems, setExpandedItems] = useState({});
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Load existing user or guest profile on mount
  useEffect(() => {
    if (user?.profile) {
      setProfile(prev => ({ ...prev, ...user.profile }));
    } else {
      try {
        const guest = localStorage.getItem('oppdesk_guest_profile');
        if (guest) setProfile(prev => ({ ...prev, ...JSON.parse(guest) }));
      } catch (e) {
        console.error(e);
      }
    }
  }, [user]);

  // Run matching on load or profile change
  const runEvaluation = async (profileToTest = profile) => {
    setLoading(true);
    try {
      const data = await api.matchEligibility(profileToTest);
      if (data.success) {
        setMatchingResults(data);
      }
    } catch (err) {
      console.error('Error running eligibility match:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runEvaluation();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    runEvaluation(profile);
  };

  const handleSaveProfile = async () => {
    try {
      await updateProfile(profile);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 2000);
    } catch (err) {
      alert('Failed to save profile: ' + err.message);
    }
  };

  const toggleExpand = (id) => {
    setExpandedItems(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const potentialList = matchingResults?.results?.potentialMatches || [];
  const checkingList = matchingResults?.results?.needsChecking || [];
  const failedList = matchingResults?.results?.notMatched || [];

  return (
    <div className="eligibility-page" style={{ padding: '2.5rem 0' }}>
      <div className="container">
        {/* Header */}
        <div style={{ marginBottom: '2rem' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              backgroundColor: '#eff6ff',
              color: '#2563eb',
              border: '1px solid #bfdbfe',
              padding: '0.25rem 0.75rem',
              borderRadius: '9999px',
              fontSize: '0.8rem',
              fontWeight: 600,
              marginBottom: '0.75rem'
            }}
          >
            <Sparkles size={14} />
            Transparent Eligibility Engine
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.5rem' }}>
            Student Profile &amp; Eligibility Matcher
          </h1>
          <p style={{ fontSize: '0.925rem', color: '#64748b', maxWidth: '820px', lineHeight: 1.5 }}>
            Enter your academic and financial background below. We evaluate each scholarship against its documented rules and give you an honest breakdown explaining every result.
          </p>
        </div>

        {/* 2-Column Layout: Profile Form on Left, Matching Results on Right */}
        <div style={{ display: 'grid', gridTemplateColumns: '360px 1fr', gap: '2rem', alignItems: 'start' }}>
          {/* Profile Form Card */}
          <div className="card" style={{ position: 'sticky', top: '84px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <User size={18} style={{ color: '#2563eb' }} />
                Your Student Profile
              </h2>
              {savedSuccess && (
                <span style={{ fontSize: '0.75rem', color: '#16a34a', fontWeight: 600 }}>
                  Profile saved!
                </span>
              )}
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {/* Institution */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Institution</label>
                <select
                  name="institution"
                  value={profile.institution}
                  onChange={handleChange}
                  className="form-control"
                  style={{ fontSize: '0.85rem' }}
                >
                  <option value="Aligarh Muslim University">Aligarh Muslim University (AMU)</option>
                  <option value="AMU School (+2 / University School)">AMU School (+2 / University School)</option>
                  <option value="Other Recognised University / College">Other Recognised University / College</option>
                </select>
              </div>

              {/* State Domicile */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">State Domicile</label>
                <select
                  name="state"
                  value={profile.state}
                  onChange={handleChange}
                  className="form-control"
                  style={{ fontSize: '0.85rem' }}
                >
                  <option value="Uttar Pradesh">Uttar Pradesh</option>
                  <option value="Rajasthan">Rajasthan</option>
                  <option value="Madhya Pradesh">Madhya Pradesh</option>
                  <option value="Uttarakhand">Uttarakhand</option>
                  <option value="Karnataka">Karnataka</option>
                  <option value="Tamil Nadu">Tamil Nadu</option>
                  <option value="Bihar">Bihar</option>
                  <option value="Delhi">Delhi</option>
                  <option value="Other State / UT">Other State / UT</option>
                </select>
              </div>

              {/* Course & Branch */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Course / Degree</label>
                  <select
                    name="course"
                    value={profile.course}
                    onChange={handleChange}
                    className="form-control"
                    style={{ fontSize: '0.85rem' }}
                  >
                    <option value="B.Tech">BE / B.Tech</option>
                    <option value="MBBS">MBBS / BDS</option>
                    <option value="B.Sc">B.Sc</option>
                    <option value="BA">B.A. (Hons.)</option>
                    <option value="B.Com">B.Com</option>
                    <option value="MA">M.A. (Urdu/Econ/ELT)</option>
                    <option value="M.Sc">M.Sc</option>
                    <option value="M.Tech">M.Tech</option>
                    <option value="Diploma Engineering">Diploma Engineering</option>
                    <option value="Class XI">Class XI</option>
                    <option value="Class XII">Class XII</option>
                  </select>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Year of Study</label>
                  <select
                    name="yearOfStudy"
                    value={profile.yearOfStudy}
                    onChange={handleChange}
                    className="form-control"
                    style={{ fontSize: '0.85rem' }}
                  >
                    <option value="1st Year">1st Year (Fresh)</option>
                    <option value="2nd Year">2nd Year</option>
                    <option value="3rd Year">3rd Year</option>
                    <option value="4th Year">4th Year</option>
                    <option value="Final Year">Final Year</option>
                  </select>
                </div>
              </div>

              {/* Marks % & Annual Income */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Marks % / CPI %</label>
                  <input
                    type="number"
                    name="marksPercent"
                    value={profile.marksPercent}
                    onChange={handleChange}
                    placeholder="e.g. 78.5"
                    step="0.1"
                    min="0"
                    max="100"
                    className="form-control"
                    style={{ fontSize: '0.85rem' }}
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Annual Income (₹)</label>
                  <input
                    type="number"
                    name="annualIncome"
                    value={profile.annualIncome}
                    onChange={handleChange}
                    placeholder="e.g. 250000"
                    min="0"
                    className="form-control"
                    style={{ fontSize: '0.85rem' }}
                  />
                </div>
              </div>

              {/* Gender & Social Category */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Gender</label>
                  <select
                    name="gender"
                    value={profile.gender}
                    onChange={handleChange}
                    className="form-control"
                    style={{ fontSize: '0.85rem' }}
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Social Category</label>
                  <select
                    name="socialCategory"
                    value={profile.socialCategory}
                    onChange={handleChange}
                    className="form-control"
                    style={{ fontSize: '0.85rem' }}
                  >
                    <option value="General">General</option>
                    <option value="OBC">OBC</option>
                    <option value="SC">SC</option>
                    <option value="ST">ST</option>
                    <option value="Minority">Minority</option>
                  </select>
                </div>
              </div>

              {/* Existing Aid Ceiling (MSUS criteria check) */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Existing Aid (₹ / month)</label>
                <input
                  type="number"
                  name="otherScholarshipMonthly"
                  value={profile.otherScholarshipMonthly}
                  onChange={handleChange}
                  placeholder="0"
                  min="0"
                  className="form-control"
                  style={{ fontSize: '0.85rem' }}
                />
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1, fontSize: '0.85rem' }}>
                  Evaluate Match
                </button>
                <button
                  type="button"
                  onClick={handleSaveProfile}
                  className="btn btn-outline"
                  title="Save profile for next time"
                  style={{ fontSize: '0.85rem' }}
                >
                  <Save size={15} />
                </button>
              </div>
            </form>
          </div>

          {/* Results Column */}
          <div>
            {/* Outcome Category Tabs */}
            <div
              style={{
                display: 'flex',
                gap: '0.5rem',
                borderBottom: '1px solid #e2e8f0',
                paddingBottom: '0.75rem',
                marginBottom: '1.5rem'
              }}
            >
              <button
                onClick={() => setActiveTab('potential')}
                className={`btn btn-sm ${activeTab === 'potential' ? 'btn-primary' : 'btn-outline'}`}
                style={{ borderRadius: '9999px', gap: '0.4rem' }}
              >
                <CheckCircle2 size={14} />
                Potential Match ({potentialList.length})
              </button>

              <button
                onClick={() => setActiveTab('checking')}
                className={`btn btn-sm ${activeTab === 'checking' ? 'btn-primary' : 'btn-outline'}`}
                style={{
                  borderRadius: '9999px',
                  gap: '0.4rem',
                  borderColor: activeTab === 'checking' ? '#2563eb' : '#fde68a',
                  color: activeTab === 'checking' ? '#ffffff' : '#92400e',
                  backgroundColor: activeTab === 'checking' ? '#2563eb' : '#fffbeb'
                }}
              >
                <HelpCircle size={14} />
                Needs Checking ({checkingList.length})
              </button>

              <button
                onClick={() => setActiveTab('failed')}
                className={`btn btn-sm ${activeTab === 'failed' ? 'btn-primary' : 'btn-outline'}`}
                style={{
                  borderRadius: '9999px',
                  gap: '0.4rem',
                  borderColor: activeTab === 'failed' ? '#2563eb' : '#fecaca',
                  color: activeTab === 'failed' ? '#ffffff' : '#991b1b',
                  backgroundColor: activeTab === 'failed' ? '#2563eb' : '#fef2f2'
                }}
              >
                <XCircle size={14} />
                Does Not Match ({failedList.length})
              </button>
            </div>

            {/* Tab Content Display */}
            {loading ? (
              <div style={{ textAlign: 'center', padding: '3rem 0', color: '#64748b' }}>
                Evaluating profile across 56 documented opportunities...
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {activeTab === 'potential' && (
                  potentialList.length === 0 ? (
                    <div className="empty-state">
                      <h3>No exact potential matches found</h3>
                      <p>Adjust your academic details or check the "Needs Checking" tab for opportunities requiring further verification.</p>
                    </div>
                  ) : (
                    potentialList.map(item => (
                      <MatchResultItem
                        key={item.scholarship.id}
                        item={item}
                        isExpanded={expandedItems[item.scholarship.id]}
                        onToggleExpand={() => toggleExpand(item.scholarship.id)}
                        onSelect={() => onSelectScholarship(item.scholarship.id)}
                        saved={isScholarshipSaved(item.scholarship.id)}
                        onToggleSave={() => toggleSaveScholarship(item.scholarship.id)}
                      />
                    ))
                  )
                )}

                {activeTab === 'checking' && (
                  checkingList.length === 0 ? (
                    <div className="empty-state">
                      <h3>No items require checking</h3>
                      <p>All recorded scholarships have been cleanly categorized as potential matches or mismatches.</p>
                    </div>
                  ) : (
                    checkingList.map(item => (
                      <MatchResultItem
                        key={item.scholarship.id}
                        item={item}
                        isExpanded={expandedItems[item.scholarship.id]}
                        onToggleExpand={() => toggleExpand(item.scholarship.id)}
                        onSelect={() => onSelectScholarship(item.scholarship.id)}
                        saved={isScholarshipSaved(item.scholarship.id)}
                        onToggleSave={() => toggleSaveScholarship(item.scholarship.id)}
                      />
                    ))
                  )
                )}

                {activeTab === 'failed' && (
                  failedList.length === 0 ? (
                    <div className="empty-state">
                      <h3>No mismatched scholarships</h3>
                      <p>Your profile meets the explicit criteria for all tested records.</p>
                    </div>
                  ) : (
                    failedList.map(item => (
                      <MatchResultItem
                        key={item.scholarship.id}
                        item={item}
                        isExpanded={expandedItems[item.scholarship.id]}
                        onToggleExpand={() => toggleExpand(item.scholarship.id)}
                        onSelect={() => onSelectScholarship(item.scholarship.id)}
                        saved={isScholarshipSaved(item.scholarship.id)}
                        onToggleSave={() => toggleSaveScholarship(item.scholarship.id)}
                      />
                    ))
                  )
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function MatchResultItem({ item, isExpanded, onToggleExpand, onSelect, saved, onToggleSave }) {
  const { scholarship, outcome, summary, criteriaBreakdown, repayableNote } = item;

  const isPotential = outcome === 'POTENTIAL_MATCH';
  const isFailed = outcome === 'NOT_MATCHED';
  const isChecking = outcome === 'NEEDS_CHECKING';

  return (
    <article
      className="card"
      style={{
        borderLeft: isPotential
          ? '4px solid #16a34a'
          : isFailed
          ? '4px solid #dc2626'
          : '4px solid #d97706',
        padding: '1.25rem'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', marginBottom: '0.65rem' }}>
        <div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center', marginBottom: '0.35rem' }}>
            <span className="badge badge-category">{scholarship.category}</span>
            {isPotential && (
              <span className="badge badge-open">
                <CheckCircle2 size={12} /> Potential Match
              </span>
            )}
            {isChecking && (
              <span className="badge badge-unverified">
                <HelpCircle size={12} /> Needs Checking
              </span>
            )}
            {isFailed && (
              <span className="badge badge-closed">
                <XCircle size={12} /> Does Not Match Criterion
              </span>
            )}
            <CycleStatusBadge status={scholarship.currentStatus} isVerified={scholarship.isCurrentCycleVerified} />
          </div>

          <h3
            onClick={onSelect}
            style={{ fontSize: '1.05rem', fontWeight: 600, color: '#0f172a', cursor: 'pointer', lineHeight: 1.35 }}
          >
            {scholarship.name}
          </h3>
          <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{scholarship.provider}</span>
        </div>

        <button
          onClick={onToggleSave}
          className="btn btn-sm btn-outline"
          style={{
            padding: '0.35rem 0.5rem',
            color: saved ? '#2563eb' : '#64748b',
            borderColor: saved ? '#93c5fd' : '#e2e8f0',
            backgroundColor: saved ? '#eff6ff' : '#ffffff'
          }}
          title={saved ? 'Remove saved' : 'Save'}
        >
          <Bookmark size={14} fill={saved ? '#2563eb' : 'none'} />
        </button>
      </div>

      {/* Summary Note */}
      <p style={{ fontSize: '0.85rem', color: '#334155', marginBottom: '0.75rem', lineHeight: 1.45 }}>
        <strong>Evaluation:</strong> {summary}
      </p>

      {/* Repayable Qard-e-Hasna alert */}
      {repayableNote && (
        <div style={{ fontSize: '0.785rem', color: '#6b21a8', backgroundColor: '#faf5ff', border: '1px solid #e9d5ff', padding: '0.4rem 0.65rem', borderRadius: '6px', marginBottom: '0.75rem' }}>
          {repayableNote}
        </div>
      )}

      {/* Expandable Criteria Checklist */}
      <div style={{ marginTop: '0.5rem', borderTop: '1px solid #f1f5f9', paddingTop: '0.75rem' }}>
        <button
          onClick={onToggleExpand}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.35rem',
            fontSize: '0.8rem',
            fontWeight: 600,
            color: '#2563eb'
          }}
        >
          {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          {isExpanded ? 'Hide Criteria Checklist' : `View Criteria Checklist (${criteriaBreakdown.length})`}
        </button>

        {isExpanded && (
          <div style={{ marginTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
            {criteriaBreakdown.map((c, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.5rem',
                  fontSize: '0.8rem',
                  padding: '0.4rem 0.65rem',
                  borderRadius: '6px',
                  backgroundColor:
                    c.status === 'passed' ? '#f0fdf4' : c.status === 'failed' ? '#fef2f2' : '#fffbeb',
                  border: `1px solid ${
                    c.status === 'passed' ? '#bbf7d0' : c.status === 'failed' ? '#fecaca' : '#fde68a'
                  }`
                }}
              >
                {c.status === 'passed' ? (
                  <CheckCircle2 size={14} style={{ color: '#16a34a', flexShrink: 0, marginTop: '2px' }} />
                ) : c.status === 'failed' ? (
                  <XCircle size={14} style={{ color: '#dc2626', flexShrink: 0, marginTop: '2px' }} />
                ) : (
                  <HelpCircle size={14} style={{ color: '#d97706', flexShrink: 0, marginTop: '2px' }} />
                )}
                <div>
                  <strong style={{ color: '#0f172a' }}>{c.criterion}:</strong>{' '}
                  <span style={{ color: '#334155' }}>{c.reason}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Card Footer Link */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.75rem' }}>
        <button onClick={onSelect} className="btn btn-sm btn-outline" style={{ fontSize: '0.8rem' }}>
          Full Scholarship Details
          <ExternalLink size={12} />
        </button>
      </div>
    </article>
  );
}
