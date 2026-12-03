import React, { useState } from 'react';
import { LogIn, User, Shield, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function Login({ onNavigate }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailRegex.test(email.trim())) {
      setError('Please enter a valid email address (e.g. student@amu.ac.in).');
      return;
    }

    setLoading(true);
    try {
      const res = await login(email, password);
      if (res.user?.role === 'admin') {
        onNavigate('admin');
      } else {
        onNavigate('scholarships');
      }
    } catch (err) {
      setError(err.message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemoStudent = () => {
    setEmail('student@amu.ac.in');
    setPassword('StudentPass123!');
  };

  const fillDemoAdmin = () => {
    setEmail('admin@opportunitydesk.edu');
    setPassword('AdminPass123!');
  };

  return (
    <div className="login-page" style={{ padding: '3.5rem 0' }}>
      <div className="container">
        <div className="card" style={{ maxWidth: '440px', margin: '0 auto', padding: '2rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.35rem' }}>
              Sign In to OpportunityDesk
            </h1>
            <p style={{ fontSize: '0.85rem', color: '#64748b' }}>
              Access your saved opportunities and application tracker.
            </p>
          </div>

          {error && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                backgroundColor: '#fef2f2',
                border: '1px solid #fecaca',
                color: '#991b1b',
                padding: '0.65rem 0.85rem',
                borderRadius: '6px',
                fontSize: '0.825rem',
                marginBottom: '1.25rem'
              }}
            >
              <AlertCircle size={15} style={{ flexShrink: 0 }} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@amu.ac.in"
                required
                className="form-control"
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="form-control"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary"
              style={{ marginTop: '0.5rem' }}
            >
              <LogIn size={15} />
              {loading ? 'Authenticating...' : 'Sign In'}
            </button>
          </form>

          {/* Quick Demo Fill Buttons */}
          <div style={{ marginTop: '1.5rem', paddingTop: '1.25rem', borderTop: '1px solid #f1f5f9' }}>
            <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block', textAlign: 'center', marginBottom: '0.65rem' }}>
              Quick Test Credentials:
            </span>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                type="button"
                onClick={fillDemoStudent}
                className="btn btn-outline btn-sm"
                style={{ flex: 1, fontSize: '0.75rem', gap: '0.3rem' }}
              >
                <User size={13} />
                Student Demo
              </button>
              <button
                type="button"
                onClick={fillDemoAdmin}
                className="btn btn-outline btn-sm"
                style={{ flex: 1, fontSize: '0.75rem', gap: '0.3rem', color: '#7c3aed', borderColor: '#ddd6fe' }}
              >
                <Shield size={13} />
                Admin Demo
              </button>
            </div>
          </div>

          <div style={{ marginTop: '1.25rem', textAlign: 'center', fontSize: '0.825rem', color: '#64748b' }}>
            Don't have an account?{' '}
            <button
              onClick={() => onNavigate('register')}
              style={{ color: '#2563eb', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer' }}
            >
              Sign Up
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
