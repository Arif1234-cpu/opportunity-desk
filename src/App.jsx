import React, { useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { HonestNoticeBanner } from './components/HonestNoticeBanner';
import { Footer } from './components/Footer';

import { Home } from './pages/Home';
import { FindScholarships } from './pages/FindScholarships';
import { ScholarshipDetail } from './pages/ScholarshipDetail';
import { EligibilityMatching } from './pages/EligibilityMatching';
import { SavedScholarships } from './pages/SavedScholarships';
import { MyApplications } from './pages/MyApplications';
import { AdminDashboard } from './pages/AdminDashboard';
import { Login } from './pages/Login';
import { Register } from './pages/Register';

export function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [selectedScholarshipId, setSelectedScholarshipId] = useState(null);
  const [directoryFilters, setDirectoryFilters] = useState({});

  const handleNavigate = (tab, filterParams = null) => {
    if (filterParams) {
      setDirectoryFilters(filterParams);
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectScholarship = (id) => {
    setSelectedScholarshipId(id);
    setActiveTab('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToDirectory = () => {
    setActiveTab('scholarships');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <AuthProvider>
      <div className="app-shell">
        <HonestNoticeBanner />
        <Navbar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onNavigate={handleNavigate}
        />

        <main className="main-content">
          {activeTab === 'home' && (
            <Home
              onNavigate={handleNavigate}
              onSelectScholarship={handleSelectScholarship}
            />
          )}

          {activeTab === 'scholarships' && (
            <FindScholarships
              initialFilters={directoryFilters}
              onSelectScholarship={handleSelectScholarship}
            />
          )}

          {activeTab === 'detail' && (
            <ScholarshipDetail
              scholarshipId={selectedScholarshipId}
              onBack={handleBackToDirectory}
              onNavigate={handleNavigate}
            />
          )}

          {activeTab === 'eligibility' && (
            <EligibilityMatching
              onSelectScholarship={handleSelectScholarship}
            />
          )}

          {activeTab === 'saved' && (
            <SavedScholarships
              onSelectScholarship={handleSelectScholarship}
              onNavigate={handleNavigate}
            />
          )}

          {activeTab === 'tracker' && (
            <MyApplications
              onSelectScholarship={handleSelectScholarship}
              onNavigate={handleNavigate}
            />
          )}

          {activeTab === 'admin' && (
            <AdminDashboard
              onSelectScholarship={handleSelectScholarship}
            />
          )}

          {activeTab === 'login' && (
            <Login
              onNavigate={handleNavigate}
            />
          )}

          {activeTab === 'register' && (
            <Register
              onNavigate={handleNavigate}
            />
          )}
        </main>

        <Footer />
      </div>
    </AuthProvider>
  );
}

export default App;
