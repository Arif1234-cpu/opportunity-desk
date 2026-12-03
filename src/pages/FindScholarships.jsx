import React, { useState, useEffect, useMemo } from 'react';
import { Search, Filter, RotateCcw, Compass, BookOpen, AlertCircle, Building2, MapPin, Award } from 'lucide-react';
import { api } from '../services/api';
import { ScholarshipCard } from '../components/ScholarshipCard';

export function FindScholarships({ initialFilters = {}, onSelectScholarship }) {
  const [scholarships, setScholarships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');

  // Filter States
  const [search, setSearch] = useState(initialFilters.search || '');
  const [selectedCategory, setSelectedCategory] = useState(initialFilters.category || '');
  const [selectedAwardType, setSelectedAwardType] = useState(initialFilters.awardType || '');
  const [selectedSubmissionType, setSelectedSubmissionType] = useState('');
  const [selectedStatus, setSelectedStatus] = useState(initialFilters.status || '');
  const [selectedInstitution, setSelectedInstitution] = useState(initialFilters.institution || '');
  const [selectedState, setSelectedState] = useState(initialFilters.state || '');
  const [selectedStudyLevel, setSelectedStudyLevel] = useState('');
  const [verificationFilter, setVerificationFilter] = useState('');

  // Fetch all scholarships on mount
  const fetchList = async () => {
    setLoading(true);
    setFetchError('');
    try {
      const data = await api.getScholarships();
      if (data.success && data.scholarships) {
        setScholarships(data.scholarships);
      } else {
        setFetchError('No scholarship records returned by the server.');
      }
    } catch (err) {
      console.error('Failed to fetch directory scholarships:', err);
      setFetchError('Cannot connect to the backend API server. Please ensure the Express server is running on port 5000.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchList();
  }, []);

  // Update when initialFilters change from parent navigation
  useEffect(() => {
    if (initialFilters.search !== undefined) setSearch(initialFilters.search);
    if (initialFilters.category !== undefined) setSelectedCategory(initialFilters.category);
    if (initialFilters.awardType !== undefined) setSelectedAwardType(initialFilters.awardType);
    if (initialFilters.status !== undefined) setSelectedStatus(initialFilters.status);
    if (initialFilters.state !== undefined) setSelectedState(initialFilters.state);
    if (initialFilters.institution !== undefined) setSelectedInstitution(initialFilters.institution);
  }, [initialFilters]);

  // Extract meaningful dynamic filter options from the dataset
  const categories = useMemo(() => {
    const set = new Set();
    scholarships.forEach(s => {
      if (s.category) set.add(s.category);
    });
    return Array.from(set).sort();
  }, [scholarships]);

  // Filter evaluation logic
  const filteredScholarships = useMemo(() => {
    return scholarships.filter(s => {
      // 1. Search Query
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchesName = s.name?.toLowerCase().includes(q);
        const matchesProvider = s.provider?.toLowerCase().includes(q);
        const matchesCategory = s.category?.toLowerCase().includes(q);
        const matchesStudy = s.studyLevel?.toLowerCase().includes(q);
        const matchesCriteria = s.otherCriteriaExclusions?.toLowerCase().includes(q);
        if (!matchesName && !matchesProvider && !matchesCategory && !matchesStudy && !matchesCriteria) {
          return false;
        }
      }

      // 2. Category
      if (selectedCategory && !s.category?.toLowerCase().includes(selectedCategory.toLowerCase())) {
        return false;
      }

      // 3. Award Type (grant vs qard-e-hasna loan)
      if (selectedAwardType && s.awardType !== selectedAwardType) {
        return false;
      }

      // 3b. Submission Mode
      if (selectedSubmissionType) {
        const type = s.submissionType || (s.officialUrl ? 'online_portal' : 'offline_physical');
        if (type !== selectedSubmissionType) return false;
      }

      // 4. Cycle Status
      if (selectedStatus) {
        const statusNorm = (s.currentStatus || '').toLowerCase();
        const timelineNorm = (s.timelineWindow || '').toLowerCase();
        if (selectedStatus === 'open' && !statusNorm.includes('open') && !statusNorm.includes('active') && !timelineNorm.includes('round the year')) return false;
        if (selectedStatus === 'round_year' && !statusNorm.includes('round the year') && !timelineNorm.includes('round the year')) return false;
        if (selectedStatus === 'seasonal' && !statusNorm.includes('annual') && !statusNorm.includes('window') && !statusNorm.includes('active')) return false;
        if (selectedStatus === 'upcoming' && !statusNorm.includes('not announced') && !statusNorm.includes('upcoming')) return false;
      }

      // 5. Institution
      if (selectedInstitution) {
        const instNorm = (s.institutionEligibility || '').toLowerCase();
        if (selectedInstitution === 'amu' && !instNorm.includes('amu') && !instNorm.includes('aligarh muslim')) return false;
        if (selectedInstitution === 'all_india' && (instNorm.includes('bonafide amu') || instNorm.includes('aligarh muslim university'))) return false;
      }

      // 6. State Domicile
      if (selectedState) {
        const domNorm = (s.domicileGeography || '').toLowerCase();
        if (selectedState === 'UP' && !domNorm.includes('uttar pradesh') && !domNorm.includes('awadh') && !domNorm.includes('sitapur')) return false;
        if (selectedState === 'other_states' && !domNorm.includes('rajasthan') && !domNorm.includes('karnataka') && !domNorm.includes('tamil nadu')) return false;
      }

      // 7. Study Level
      if (selectedStudyLevel) {
        const studyNorm = (s.studyLevel || '').toLowerCase();
        if (selectedStudyLevel === 'engineering' && !studyNorm.includes('b.tech') && !studyNorm.includes('engineering') && !studyNorm.includes('be')) return false;
        if (selectedStudyLevel === 'ug' && !studyNorm.includes('ug') && !studyNorm.includes('graduation') && !studyNorm.includes('bachelor') && !studyNorm.includes('b.tech') && !studyNorm.includes('b.com')) return false;
        if (selectedStudyLevel === 'pg' && !studyNorm.includes('postgraduate') && !studyNorm.includes('pg') && !studyNorm.includes('m.a') && !studyNorm.includes('m.sc')) return false;
        if (selectedStudyLevel === 'school' && !studyNorm.includes('class xi') && !studyNorm.includes('class xii') && !studyNorm.includes('school')) return false;
      }

      // 8. Verification Status
      if (verificationFilter === 'verified' && !s.isCurrentCycleVerified) return false;
      if (verificationFilter === 'unverified' && s.isCurrentCycleVerified) return false;

      return true;
    });
  }, [scholarships, search, selectedCategory, selectedAwardType, selectedSubmissionType, selectedStatus, selectedInstitution, selectedState, selectedStudyLevel, verificationFilter]);

  const handleResetFilters = () => {
    setSearch('');
    setSelectedCategory('');
    setSelectedAwardType('');
    setSelectedSubmissionType('');
    setSelectedStatus('');
    setSelectedInstitution('');
    setSelectedState('');
    setSelectedStudyLevel('');
    setVerificationFilter('');
  };

  const hasActiveFilters = Boolean(
    search || selectedCategory || selectedAwardType || selectedSubmissionType || selectedStatus ||
    selectedInstitution || selectedState || selectedStudyLevel || verificationFilter
  );

  return (
    <div className="directory-page" style={{ padding: '2.5rem 0' }}>
      <div className="container">
        {/* Header */}
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.4rem' }}>
            Find Scholarships
          </h1>
          <p style={{ fontSize: '0.925rem', color: '#64748b' }}>
            Explore verified opportunities across AMU endowments, Uttar Pradesh government fee reimbursements, and National programs.
          </p>
        </div>

        {/* Search Bar & Reset Row */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.75rem',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '1.5rem',
            backgroundColor: '#ffffff',
            padding: '1rem',
            borderRadius: '10px',
            border: '1px solid #e2e8f0',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1, minWidth: '280px' }}>
            <Search size={18} style={{ color: '#94a3b8' }} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by keyword, scholarship name, provider, or keywords..."
              style={{
                width: '100%',
                border: 'none',
                outline: 'none',
                fontSize: '0.95rem',
                color: '#0f172a'
              }}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 500 }}>
              Showing <strong>{filteredScholarships.length}</strong> of {scholarships.length} opportunities
            </span>
            {hasActiveFilters && (
              <button
                onClick={handleResetFilters}
                className="btn btn-sm btn-outline"
                style={{ fontSize: '0.8rem', color: '#dc2626', borderColor: '#fca5a5' }}
              >
                <RotateCcw size={13} />
                Clear Filters
              </button>
            )}
          </div>
        </div>

        {/* Directory Layout: Filter Controls + Results Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '2rem', alignItems: 'start' }}>
          {/* Filters Sidebar */}
          <aside
            style={{
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              padding: '1.25rem',
              position: 'sticky',
              top: '84px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, fontSize: '0.95rem', marginBottom: '1.25rem', color: '#0f172a' }}>
              <Filter size={16} style={{ color: '#2563eb' }} />
              Directory Filters
            </div>

            {/* Category Filter */}
            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="form-control"
                style={{ fontSize: '0.85rem' }}
              >
                <option value="">All Categories ({categories.length})</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Award Type (Grant vs Loan) */}
            <div className="form-group">
              <label className="form-label">Award Type</label>
              <select
                value={selectedAwardType}
                onChange={(e) => setSelectedAwardType(e.target.value)}
                className="form-control"
                style={{ fontSize: '0.85rem' }}
              >
                <option value="">All Award Types</option>
                <option value="scholarship_grant">Scholarships &amp; Grants (Non-repayable)</option>
                <option value="qard_e_hasna_loan">Qard-e-Hasna (Repayable Loans)</option>
              </select>
            </div>

            {/* Submission Mode Filter */}
            <div className="form-group">
              <label className="form-label">Submission Mode</label>
              <select
                value={selectedSubmissionType}
                onChange={(e) => setSelectedSubmissionType(e.target.value)}
                className="form-control"
                style={{ fontSize: '0.85rem' }}
              >
                <option value="">All Submission Modes</option>
                <option value="online_portal">Online Application Portal (NSP, UP, Corporate)</option>
                <option value="offline_physical">Offline Physical Form (In-Person / MSUS)</option>
                <option value="google_form_notice">Circular &amp; Google Form (AMU Alumni)</option>
                <option value="offline_postal">Offline Proforma (By Speed Post)</option>
              </select>
            </div>

            {/* Application Cycle Status */}
            <div className="form-group">
              <label className="form-label">Application Cycle</label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="form-control"
                style={{ fontSize: '0.85rem' }}
              >
                <option value="">All Application Cycles</option>
                <option value="open">Active / Open Window</option>
                <option value="seasonal">Annual / Seasonal Cycles</option>
                <option value="round_year">Open Round the Year</option>
                <option value="upcoming">Upcoming Cycles</option>
              </select>
            </div>

            {/* Institution Scope */}
            <div className="form-group">
              <label className="form-label">Institution Scope</label>
              <select
                value={selectedInstitution}
                onChange={(e) => setSelectedInstitution(e.target.value)}
                className="form-control"
                style={{ fontSize: '0.85rem' }}
              >
                <option value="">All Institutions</option>
                <option value="amu">AMU Students Only</option>
                <option value="all_india">Open Across India / Other Colleges</option>
              </select>
            </div>

            {/* State Domicile */}
            <div className="form-group">
              <label className="form-label">Domicile Requirement</label>
              <select
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="form-control"
                style={{ fontSize: '0.85rem' }}
              >
                <option value="">All States / Unspecified</option>
                <option value="UP">Uttar Pradesh Domicile Required</option>
                <option value="other_states">Specific States (RJ, MP, UK, TN, etc.)</option>
              </select>
            </div>

            {/* Course / Study Level */}
            <div className="form-group">
              <label className="form-label">Study Level</label>
              <select
                value={selectedStudyLevel}
                onChange={(e) => setSelectedStudyLevel(e.target.value)}
                className="form-control"
                style={{ fontSize: '0.85rem' }}
              >
                <option value="">All Levels</option>
                <option value="engineering">BE / B.Tech / Engineering</option>
                <option value="ug">General Undergraduate (Degree)</option>
                <option value="pg">Postgraduate (MA, M.Sc, etc.)</option>
                <option value="school">Class XI - XII / Pre-Medical</option>
              </select>
            </div>

            {/* Information Completeness / Verification */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Verification Status</label>
              <select
                value={verificationFilter}
                onChange={(e) => setVerificationFilter(e.target.value)}
                className="form-control"
                style={{ fontSize: '0.85rem' }}
              >
                <option value="">All Records</option>
                <option value="verified">Officially Verified Cycle</option>
                <option value="unverified">Needs Cycle Verification</option>
              </select>
            </div>
          </aside>

          {/* Results Grid */}
          <main>
            {loading ? (
              <div style={{ textAlign: 'center', padding: '4rem 0', color: '#64748b' }}>
                Loading opportunities...
              </div>
            ) : fetchError ? (
              <div className="card" style={{ textAlign: 'center', padding: '3rem 2rem', backgroundColor: '#fef2f2', border: '1px solid #fecaca' }}>
                <AlertCircle size={36} style={{ color: '#dc2626', margin: '0 auto 1rem auto' }} />
                <h3 style={{ color: '#991b1b', marginBottom: '0.5rem' }}>Backend Connection Issue</h3>
                <p style={{ color: '#7f1d1d', maxWidth: '520px', margin: '0 auto 1.25rem auto', fontSize: '0.9rem' }}>
                  {fetchError}
                </p>
                <button onClick={fetchList} className="btn btn-primary btn-sm">
                  <RotateCcw size={13} />
                  Retry Connection
                </button>
              </div>
            ) : filteredScholarships.length === 0 ? (
              <div className="empty-state">
                <AlertCircle size={36} style={{ color: '#94a3b8', margin: '0 auto 1rem auto' }} />
                <h3>No scholarships matched your filters</h3>
                <p>
                  No opportunities in the dataset satisfy the combined criteria selected above. Try resetting filters to view all records.
                </p>
                <button onClick={handleResetFilters} className="btn btn-outline">
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="grid-2">
                {filteredScholarships.map(sch => (
                  <ScholarshipCard
                    key={sch.id}
                    scholarship={sch}
                    onSelect={(id) => onSelectScholarship(id)}
                  />
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
