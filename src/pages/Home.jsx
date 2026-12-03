import React, { useState, useEffect } from 'react';
import {
  Search, Compass, ShieldCheck, CheckCircle2, AlertCircle, ArrowRight,
  BookOpen, Layers, Award, Building, Landmark, ChevronRight, Calendar, Check
} from 'lucide-react';
import { api } from '../services/api';
import { ScholarshipCard } from '../components/ScholarshipCard';

export function Home({ onNavigate, onSelectScholarship }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [featuredOpportunities, setFeaturedOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const data = await api.getScholarships();
        if (data.success && data.scholarships) {
          // Display top 6 diverse featured opportunities
          setFeaturedOpportunities(data.scholarships.slice(0, 6));
        }
      } catch (err) {
        console.error('Failed to load home data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (onNavigate) {
      onNavigate('scholarships', { search: searchQuery });
    }
  };

  const handleCategoryClick = (categoryFilter) => {
    if (onNavigate) {
      onNavigate('scholarships', categoryFilter);
    }
  };

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section
        style={{
          backgroundColor: '#ffffff',
          borderBottom: '1px solid #e2e8f0',
          padding: '4rem 0 3.5rem 0'
        }}
      >
        <div className="container">
          <div style={{ maxWidth: '820px', margin: '0 auto', textAlign: 'center' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                backgroundColor: '#eff6ff',
                color: '#2563eb',
                border: '1px solid #bfdbfe',
                padding: '0.3rem 0.85rem',
                borderRadius: '9999px',
                fontSize: '0.8rem',
                fontWeight: 600,
                marginBottom: '1.25rem'
              }}
            >
              <ShieldCheck size={14} />
              Verified &amp; Transparent Scholarship Platform
            </div>

            <h1
              style={{
                fontSize: '2.5rem',
                fontWeight: 800,
                color: '#0f172a',
                lineHeight: 1.2,
                letterSpacing: '-0.025em',
                marginBottom: '1.25rem'
              }}
            >
              Discover scholarships with verified eligibility and realistic application windows.
            </h1>

            <p
              style={{
                fontSize: '1.1rem',
                color: '#475569',
                lineHeight: 1.6,
                marginBottom: '2rem'
              }}
            >
              OpportunityDesk helps students discover AMU alumni funds, Uttar Pradesh government fee reimbursement schemes, National Scholarship Portal (NSP) programs, and top corporate foundation grants without confusing expired dates or fabricated claims.
            </p>

            {/* Main Search Input */}
            <form
              onSubmit={handleSearchSubmit}
              style={{
                display: 'flex',
                gap: '0.5rem',
                maxWidth: '620px',
                margin: '0 auto 1.5rem auto',
                backgroundColor: '#ffffff',
                border: '2px solid #2563eb',
                borderRadius: '10px',
                padding: '0.35rem 0.4rem 0.35rem 1rem',
                boxShadow: '0 4px 12px rgba(37, 99, 235, 0.08)'
              }}
            >
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by scholarship, provider, course (B.Tech, MBBS, PG)..."
                style={{
                  flex: 1,
                  border: 'none',
                  outline: 'none',
                  fontSize: '0.95rem',
                  color: '#0f172a'
                }}
              />
              <button type="submit" className="btn btn-primary" style={{ padding: '0.6rem 1.25rem' }}>
                <Search size={16} />
                Search
              </button>
            </form>

            {/* Quick Filter Pills */}
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.5rem', fontSize: '0.825rem' }}>
              <span style={{ color: '#64748b', alignSelf: 'center', marginRight: '0.25rem' }}>Popular categories:</span>
              <button
                onClick={() => handleCategoryClick({ category: 'AMU' })}
                className="btn btn-sm btn-outline"
                style={{ borderRadius: '9999px', fontSize: '0.8rem' }}
              >
                AMU &amp; Alumni Funds
              </button>
              <button
                onClick={() => handleCategoryClick({ state: 'Uttar Pradesh' })}
                className="btn btn-sm btn-outline"
                style={{ borderRadius: '9999px', fontSize: '0.8rem' }}
              >
                Uttar Pradesh Schemes
              </button>
              <button
                onClick={() => handleCategoryClick({ category: 'National' })}
                className="btn btn-sm btn-outline"
                style={{ borderRadius: '9999px', fontSize: '0.8rem' }}
              >
                National (NSP)
              </button>
              <button
                onClick={() => handleCategoryClick({ awardType: 'qard_e_hasna_loan' })}
                className="btn btn-sm btn-outline"
                style={{ borderRadius: '9999px', fontSize: '0.8rem', color: '#6b21a8', borderColor: '#e9d5ff' }}
              >
                Qard-e-Hasna Loans
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Balanced Platform Highlights (Replacing the former weird counter) */}
      <section style={{ backgroundColor: '#ffffff', borderBottom: '1px solid #e2e8f0', padding: '1.75rem 0' }}>
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '1.5rem',
              alignItems: 'center'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
              <div style={{ backgroundColor: '#eff6ff', color: '#2563eb', padding: '0.5rem', borderRadius: '8px' }}>
                <Calendar size={20} />
              </div>
              <div>
                <strong style={{ fontSize: '0.9rem', color: '#0f172a', display: 'block' }}>Seasonal Windows</strong>
                <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                  Clear recurring annual cycles (e.g. Aug–Oct, July–Dec) rather than guessing single expired deadlines.
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
              <div style={{ backgroundColor: '#f0fdf4', color: '#166534', padding: '0.5rem', borderRadius: '8px' }}>
                <CheckCircle2 size={20} />
              </div>
              <div>
                <strong style={{ fontSize: '0.9rem', color: '#0f172a', display: 'block' }}>Substantial Awards</strong>
                <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                  Curated genuine opportunities covering tuition fee reimbursement, living grants, and academic support.
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
              <div style={{ backgroundColor: '#faf5ff', color: '#7c3aed', padding: '0.5rem', borderRadius: '8px' }}>
                <Layers size={20} />
              </div>
              <div>
                <strong style={{ fontSize: '0.9rem', color: '#0f172a', display: 'block' }}>Transparent Classifications</strong>
                <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                  Repayable loans (Qard-e-Hasna) are kept strictly separate from non-repayable grants.
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories & Architecture Section */}
      <section style={{ padding: '3.5rem 0' }}>
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.75rem' }}>
            <div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0f172a' }}>Explore by Scheme Category</h2>
              <p style={{ fontSize: '0.875rem', color: '#64748b' }}>
                Discover programs organized by institution, government level, and funding foundation.
              </p>
            </div>
            <button
              onClick={() => onNavigate('scholarships')}
              className="btn btn-outline btn-sm"
            >
              Browse Full Directory
              <ChevronRight size={14} />
            </button>
          </div>

          <div className="grid-4">
            <div
              className="card"
              onClick={() => handleCategoryClick({ category: 'AMU' })}
              style={{ cursor: 'pointer', transition: 'all 0.15s ease' }}
            >
              <div style={{ color: '#2563eb', marginBottom: '0.75rem' }}><Building size={28} /></div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 600, marginBottom: '0.35rem' }}>AMU &amp; Alumni Funds</h3>
              <p style={{ fontSize: '0.825rem', color: '#64748b', marginBottom: '0.75rem' }}>
                Aligarh Alumni Association (DC, UK, Australia), Kidwai Endowment, and university welfare relief funds.
              </p>
              <span style={{ fontSize: '0.75rem', color: '#2563eb', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                View AMU Opportunities <ChevronRight size={12} />
              </span>
            </div>

            <div
              className="card"
              onClick={() => handleCategoryClick({ state: 'Uttar Pradesh' })}
              style={{ cursor: 'pointer' }}
            >
              <div style={{ color: '#059669', marginBottom: '0.75rem' }}><Landmark size={28} /></div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 600, marginBottom: '0.35rem' }}>Uttar Pradesh Schemes</h3>
              <p style={{ fontSize: '0.825rem', color: '#64748b', marginBottom: '0.75rem' }}>
                UP Postmatric scholarship &amp; fee reimbursement for General, OBC, SC/ST, and Minority domiciles.
              </p>
              <span style={{ fontSize: '0.75rem', color: '#059669', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                View UP Schemes <ChevronRight size={12} />
              </span>
            </div>

            <div
              className="card"
              onClick={() => handleCategoryClick({ category: 'National' })}
              style={{ cursor: 'pointer' }}
            >
              <div style={{ color: '#d97706', marginBottom: '0.75rem' }}><Award size={28} /></div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 600, marginBottom: '0.35rem' }}>National (NSP)</h3>
              <p style={{ fontSize: '0.825rem', color: '#64748b', marginBottom: '0.75rem' }}>
                Central sector schemes, Ministry of Minority Affairs postmatric scholarships, AICTE Pragati for girls, and PM-USP.
              </p>
              <span style={{ fontSize: '0.75rem', color: '#d97706', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                View National Schemes <ChevronRight size={12} />
              </span>
            </div>

            <div
              className="card"
              onClick={() => handleCategoryClick({ awardType: 'qard_e_hasna_loan' })}
              style={{ cursor: 'pointer', borderLeft: '4px solid #9333ea' }}
            >
              <div style={{ color: '#9333ea', marginBottom: '0.75rem' }}><Layers size={28} /></div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 600, marginBottom: '0.35rem' }}>Qard-e-Hasna (Loans)</h3>
              <p style={{ fontSize: '0.825rem', color: '#64748b', marginBottom: '0.75rem' }}>
                Muslim Social Uplift Society (MSUS) interest-free repayable loans for MBBS, B.Tech, and professional courses.
              </p>
              <span style={{ fontSize: '0.75rem', color: '#9333ea', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                View Qard-e-Hasna <ChevronRight size={12} />
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Transparent Evaluation Feature Callout */}
      <section style={{ backgroundColor: '#ffffff', borderTop: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0', padding: '3.5rem 0' }}>
        <div className="container">
          <div className="grid-2" style={{ alignItems: 'center', gap: '3rem' }}>
            <div>
              <span
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  color: '#2563eb',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  display: 'block',
                  marginBottom: '0.5rem'
                }}
              >
                Rule-Based Transparency
              </span>
              <h2 style={{ fontSize: '1.85rem', fontWeight: 800, color: '#0f172a', lineHeight: 1.3, marginBottom: '1rem' }}>
                Understand exactly why you qualify — or why you don't.
              </h2>
              <p style={{ fontSize: '0.95rem', color: '#475569', lineHeight: 1.6, marginBottom: '1.25rem' }}>
                Rather than ambiguous recommendations, OpportunityDesk compares your exact degree branch, year of study, academic score, family income, and state domicile against official eligibility criteria.
              </p>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.75rem', fontSize: '0.875rem', color: '#334155' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <CheckCircle2 size={16} style={{ color: '#16a34a' }} />
                  <span><strong>Potential Match:</strong> All recorded criteria match your academic and financial profile.</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <AlertCircle size={16} style={{ color: '#d97706' }} />
                  <span><strong>Needs Checking:</strong> Specific criteria or departmental notices require manual verification.</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <AlertCircle size={16} style={{ color: '#dc2626' }} />
                  <span><strong>Does Not Match:</strong> Explicit exclusion stated (e.g. income limit exceeded or course mismatch).</span>
                </li>
              </ul>
              <button
                onClick={() => onNavigate('eligibility')}
                className="btn btn-primary"
                style={{ padding: '0.65rem 1.25rem' }}
              >
                Check My Eligibility Now
                <ArrowRight size={15} />
              </button>
            </div>

            <div
              style={{
                backgroundColor: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '12px',
                padding: '1.75rem',
                fontSize: '0.85rem'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.75rem' }}>
                <span style={{ fontWeight: 600, color: '#0f172a' }}>Sample Eligibility Check</span>
                <span className="badge badge-open">Potential Match</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748b' }}>Institution:</span>
                  <span style={{ color: '#166534', fontWeight: 500 }}>✓ Aligarh Muslim University (Bonafide)</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748b' }}>Course / Year:</span>
                  <span style={{ color: '#166534', fontWeight: 500 }}>✓ B.Tech 3rd Year (Matches eligible UG)</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748b' }}>Academic Score:</span>
                  <span style={{ color: '#166534', fontWeight: 500 }}>✓ 78.5% (Meets min 60% requirement)</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748b' }}>Family Income:</span>
                  <span style={{ color: '#166534', fontWeight: 500 }}>✓ ₹2,50,000 (Within limit)</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748b' }}>Existing Aid:</span>
                  <span style={{ color: '#166534', fontWeight: 500 }}>✓ ₹0/mo (Meets ≤ ₹1,000 ceiling)</span>
                </div>
              </div>
              <div style={{ marginTop: '1.25rem', paddingTop: '0.75rem', borderTop: '1px solid #e2e8f0', fontSize: '0.75rem', color: '#64748b' }}>
                Transparent breakdown provided for each opportunity in the database.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Curated Opportunities */}
      <section style={{ padding: '3.5rem 0' }}>
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.75rem' }}>
            <div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0f172a' }}>Featured Opportunities</h2>
              <p style={{ fontSize: '0.875rem', color: '#64748b' }}>
                Verified schemes with active recurring windows and substantial benefits.
              </p>
            </div>
            <button
              onClick={() => onNavigate('scholarships')}
              className="btn btn-outline btn-sm"
            >
              View Full Directory
            </button>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '3rem 0', color: '#64748b' }}>Loading scholarship records...</div>
          ) : (
            <div className="grid-3">
              {featuredOpportunities.map(sch => (
                <ScholarshipCard
                  key={sch.id}
                  scholarship={sch}
                  onSelect={(id) => onSelectScholarship(id)}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
