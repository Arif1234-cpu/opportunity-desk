import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('oppdesk_token'));
  const [savedIds, setSavedIds] = useState(() => {
    try {
      const stored = localStorage.getItem('oppdesk_guest_saved');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });
  const [loading, setLoading] = useState(true);

  // Load user session on boot
  useEffect(() => {
    async function loadSession() {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const data = await api.getMe();
        if (data.success && data.user) {
          setUser(data.user);
          if (data.user.savedScholarships) {
            setSavedIds(data.user.savedScholarships);
          }
        }
      } catch (err) {
        console.warn('Session expired or server unavailable:', err.message);
        localStorage.removeItem('oppdesk_token');
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    }
    loadSession();
  }, [token]);

  const login = async (email, password) => {
    const data = await api.login(email, password);
    if (data.token) {
      localStorage.setItem('oppdesk_token', data.token);
      setToken(data.token);
      setUser(data.user);
      if (data.user.savedScholarships) {
        setSavedIds(data.user.savedScholarships);
      }
    }
    return data;
  };

  const register = async (name, email, password) => {
    const data = await api.register(name, email, password);
    if (data.token) {
      localStorage.setItem('oppdesk_token', data.token);
      setToken(data.token);
      setUser(data.user);
    }
    return data;
  };

  const logout = () => {
    localStorage.removeItem('oppdesk_token');
    setToken(null);
    setUser(null);
    // keep guest saved or reset
  };

  const updateProfile = async (profileData) => {
    if (user) {
      const res = await api.updateProfile(profileData);
      setUser(prev => ({ ...prev, profile: res.profile }));
      return res;
    } else {
      localStorage.setItem('oppdesk_guest_profile', JSON.stringify(profileData));
      return { success: true, profile: profileData };
    }
  };

  const toggleSaveScholarship = async (scholarshipId) => {
    const isSaved = savedIds.includes(scholarshipId);
    let nextSaved;

    if (isSaved) {
      nextSaved = savedIds.filter(id => id !== scholarshipId);
      if (user) {
        try { await api.unsaveScholarship(scholarshipId); } catch (e) { console.error(e); }
      }
    } else {
      nextSaved = [...savedIds, scholarshipId];
      if (user) {
        try { await api.saveScholarship(scholarshipId); } catch (e) { console.error(e); }
      }
    }

    setSavedIds(nextSaved);
    localStorage.setItem('oppdesk_guest_saved', JSON.stringify(nextSaved));
    return !isSaved;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        savedIds,
        loading,
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
        updateProfile,
        toggleSaveScholarship,
        isScholarshipSaved: (id) => savedIds.includes(id)
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
