import React, { useState, useRef, useEffect } from 'react';
import {
  Compass, Sparkles, Bookmark, CheckSquare, Shield, LogOut,
  User, ChevronDown, ExternalLink, Settings, UserCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function Navbar({ activeTab, setActiveTab, onNavigate }) {
  const { user, isAdmin, logout, savedIds } = useAuth();
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const handleNav = (tab, param = null) => {
    setActiveTab(tab);
    setProfileDropdownOpen(false);
    if (onNavigate) onNavigate(tab, param);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setProfileDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Compute initials for avatar (e.g., "MK" for Mohammad Khan)
  const getInitials = (name) => {
    if (!name) return 'U';
    const parts = name.trim().split(' ');
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        {/* Brand */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleNav('home');
          }}
          className="brand"
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ color: '#2563eb', fontWeight: 800, fontSize: '1.35rem', letterSpacing: '-0.02em' }}>Opportunity</span>
            <span style={{ color: '#0f172a', fontWeight: 800, fontSize: '1.35rem', letterSpacing: '-0.02em' }}>Desk</span>
          </div>
          <span className="brand-badge">AMU &amp; National</span>
        </a>

        {/* Desktop Nav Links */}
        <nav className="nav-links" aria-label="Main Navigation">
          <a
            href="#scholarships"
            onClick={(e) => { e.preventDefault(); handleNav('scholarships'); }}
            className={`nav-link ${activeTab === 'scholarships' ? 'active' : ''}`}
          >
            <Compass size={16} />
            Find Scholarships
          </a>

          <a
            href="#eligibility"
            onClick={(e) => { e.preventDefault(); handleNav('eligibility'); }}
            className={`nav-link ${activeTab === 'eligibility' ? 'active' : ''}`}
          >
            <Sparkles size={16} />
            Eligibility Matcher
          </a>

          <a
            href="#saved"
            onClick={(e) => { e.preventDefault(); handleNav('saved'); }}
            className={`nav-link ${activeTab === 'saved' ? 'active' : ''}`}
          >
            <Bookmark size={16} />
            Saved
            {savedIds.length > 0 && (
              <span
                style={{
                  backgroundColor: '#eff6ff',
                  color: '#2563eb',
                  border: '1px solid #bfdbfe',
                  borderRadius: '9999px',
                  fontSize: '0.7rem',
                  padding: '0.1rem 0.45rem',
                  fontWeight: 700
                }}
              >
                {savedIds.length}
              </span>
            )}
          </a>

          <a
            href="#tracker"
            onClick={(e) => { e.preventDefault(); handleNav('tracker'); }}
            className={`nav-link ${activeTab === 'tracker' ? 'active' : ''}`}
          >
            <CheckSquare size={16} />
            My Applications
          </a>

          {isAdmin && (
            <a
              href="#admin"
              onClick={(e) => { e.preventDefault(); handleNav('admin'); }}
              className={`nav-link ${activeTab === 'admin' ? 'active' : ''}`}
              style={{ color: '#7c3aed', fontWeight: 600 }}
            >
              <Shield size={16} />
              Admin
            </a>
          )}
        </nav>

        {/* Right Auth / Profile Controls */}
        <div className="nav-right" ref={dropdownRef} style={{ position: 'relative' }}>
          {user ? (
            <div>
              {/* Interactive Profile Button with Avatar */}
              <button
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.65rem',
                  padding: '0.35rem 0.65rem',
                  backgroundColor: profileDropdownOpen ? '#eff6ff' : '#ffffff',
                  border: `1px solid ${profileDropdownOpen ? '#bfdbfe' : '#e2e8f0'}`,
                  borderRadius: '9999px',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
                aria-expanded={profileDropdownOpen}
                aria-label="User account menu"
              >
                {/* Avatar Badge */}
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    backgroundColor: isAdmin ? '#7c3aed' : '#2563eb',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '0.8rem',
                    letterSpacing: '0.02em',
                    flexShrink: 0
                  }}
                >
                  {getInitials(user.name)}
                </div>

                {/* Name & Role Preview */}
                <div style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', lineHeight: 1.2 }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#0f172a' }}>
                    {user.name.split(' ')[0]}
                  </span>
                  <span style={{ fontSize: '0.7rem', color: '#64748b' }}>
                    {isAdmin ? 'Admin' : 'Student'}
                  </span>
                </div>

                <ChevronDown
                  size={14}
                  style={{
                    color: '#64748b',
                    transform: profileDropdownOpen ? 'rotate(180deg)' : 'none',
                    transition: 'transform 0.15s ease'
                  }}
                />
              </button>

              {/* Floating Profile Dropdown Menu */}
              {profileDropdownOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: '46px',
                    right: 0,
                    width: '260px',
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.05)',
                    padding: '0.75rem',
                    zIndex: 100,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.35rem'
                  }}
                >
                  {/* User Summary Header */}
                  <div
                    style={{
                      padding: '0.5rem 0.65rem 0.75rem 0.65rem',
                      borderBottom: '1px solid #f1f5f9',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.2rem'
                    }}
                  >
                    <strong style={{ fontSize: '0.9rem', color: '#0f172a' }}>{user.name}</strong>
                    <span style={{ fontSize: '0.785rem', color: '#64748b' }}>{user.email}</span>
                    <div style={{ marginTop: '0.3rem', display: 'flex', gap: '0.35rem' }}>
                      <span
                        className="badge"
                        style={{
                          fontSize: '0.685rem',
                          backgroundColor: isAdmin ? '#faf5ff' : '#eff6ff',
                          color: isAdmin ? '#7c3aed' : '#2563eb',
                          borderColor: isAdmin ? '#ddd6fe' : '#bfdbfe'
                        }}
                      >
                        {isAdmin ? 'System Administrator' : 'AMU Student'}
                      </span>
                    </div>
                  </div>

                  {/* Dropdown Navigation Actions */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', padding: '0.35rem 0' }}>
                    <button
                      onClick={() => handleNav('eligibility')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.65rem',
                        padding: '0.55rem 0.65rem',
                        fontSize: '0.85rem',
                        color: '#334155',
                        borderRadius: '6px',
                        textAlign: 'left',
                        cursor: 'pointer',
                        transition: 'background-color 0.1s ease'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                      <User size={15} style={{ color: '#2563eb' }} />
                      <span>My Profile &amp; Matcher</span>
                    </button>

                    <button
                      onClick={() => handleNav('tracker')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.65rem',
                        padding: '0.55rem 0.65rem',
                        fontSize: '0.85rem',
                        color: '#334155',
                        borderRadius: '6px',
                        textAlign: 'left',
                        cursor: 'pointer',
                        transition: 'background-color 0.1s ease'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                      <CheckSquare size={15} style={{ color: '#059669' }} />
                      <span>My Applications Tracker</span>
                    </button>

                    <button
                      onClick={() => handleNav('saved')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0.55rem 0.65rem',
                        fontSize: '0.85rem',
                        color: '#334155',
                        borderRadius: '6px',
                        textAlign: 'left',
                        cursor: 'pointer',
                        transition: 'background-color 0.1s ease'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                        <Bookmark size={15} style={{ color: '#d97706' }} />
                        <span>Saved Scholarships</span>
                      </div>
                      {savedIds.length > 0 && (
                        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#2563eb' }}>
                          {savedIds.length}
                        </span>
                      )}
                    </button>

                    {isAdmin && (
                      <button
                        onClick={() => handleNav('admin')}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.65rem',
                          padding: '0.55rem 0.65rem',
                          fontSize: '0.85rem',
                          color: '#7c3aed',
                          fontWeight: 600,
                          borderRadius: '6px',
                          textAlign: 'left',
                          cursor: 'pointer',
                          transition: 'background-color 0.1s ease'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#faf5ff'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                      >
                        <Shield size={15} style={{ color: '#7c3aed' }} />
                        <span>Admin Console</span>
                      </button>
                    )}
                  </div>

                  {/* Sign Out Action */}
                  <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '0.35rem' }}>
                    <button
                      onClick={() => {
                        setProfileDropdownOpen(false);
                        logout();
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.65rem',
                        padding: '0.55rem 0.65rem',
                        fontSize: '0.85rem',
                        color: '#dc2626',
                        borderRadius: '6px',
                        textAlign: 'left',
                        width: '100%',
                        cursor: 'pointer'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#fef2f2'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                      <LogOut size={15} />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <button
                onClick={() => handleNav('login')}
                className="btn btn-sm btn-outline"
              >
                Sign In
              </button>
              <button
                onClick={() => handleNav('register')}
                className="btn btn-sm btn-primary"
              >
                Sign Up
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
