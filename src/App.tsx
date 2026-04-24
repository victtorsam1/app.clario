/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { AppLayout } from './components/AppLayout';
import { Dashboard } from './components/Dashboard';
import { Agenda } from './components/Agenda';
import { Patients } from './components/Patients';
import { Finance } from './components/Finance';
import { Cobrancas } from './components/Cobrancas';
import { Stock } from './components/Stock';
import { Documents } from './components/Documents';
import { Insights } from './components/Insights';
import { LandingPage } from './components/LandingPage';
import { Login } from './components/Login';
import { Onboarding } from './components/Onboarding';
import { Settings } from './components/Settings';
import { Marketing } from './components/Marketing';
import { useApp } from './context/AppContext';

export default function App() {
  const { isAuthenticated, userProfile, logout } = useApp();
  const [view, setView] = useState<'landing' | 'login' | 'signup'>('landing');
  const [activeTab, setActiveTab] = useState('dashboard');

  if (view === 'landing' && !isAuthenticated) {
    return (
      <LandingPage 
        onEnterApp={(mode) => setView(mode === 'signup' ? 'signup' : 'login')} 
      />
    );
  }

  if (!isAuthenticated) {
    return (
      <Login 
        initialMode={view === 'signup' ? 'signup' : 'login'} 
        onBack={() => setView('landing')} 
      />
    );
  }

  if (!userProfile) {
    return <Onboarding />;
  }

  // Ensure activeTab is a valid string
  const currentTab = activeTab || 'dashboard';

  const renderTab = () => {
    switch (currentTab) {
      case 'dashboard': return <Dashboard onNavigate={setActiveTab} />;
      case 'agenda': return <Agenda onNavigate={setActiveTab} />;
      case 'pacientes': return <Patients onNavigate={setActiveTab} />;
      case 'financeiro': return <Finance onNavigate={setActiveTab} />;
      case 'cobrancas': return <Cobrancas onNavigate={setActiveTab} />;
      case 'estoque': return <Stock onNavigate={setActiveTab} />;
      case 'documentos': return <Documents />;
      case 'settings': return <Settings />;
      case 'marketing': return <Marketing />;
      case 'insights': return <Insights onNavigate={setActiveTab} />;
      default: return <Dashboard onNavigate={setActiveTab} />;
    }
  };

  return (
    <AppLayout 
      activeTab={activeTab} 
      setActiveTab={setActiveTab} 
      onLogout={logout}
    >
      <AnimatePresence mode="wait">
        <div key={activeTab}>
          {renderTab()}
        </div>
      </AnimatePresence>
    </AppLayout>
  );
}
