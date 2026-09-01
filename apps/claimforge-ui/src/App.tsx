// =============================================================================
// MIT License
// Copyright (c) 2026 Aparavi Software AG
// =============================================================================

/**
 * ClaimForge — root component rendered by the RocketRide shell.
 */

import React, { useState } from 'react';
import type { ShellAppProps } from 'shell';
import { AppLayout } from 'shell';

import LandingPage from './components/LandingPage';
import ClaimIntakeForm from './components/ClaimIntakeForm';
import AdjusterDashboard from './components/AdjusterDashboard';

import './index.css';

// =============================================================================
// COMPONENT
// =============================================================================

const Content: React.FC<ShellAppProps> = ({ isConnected, identity }) => {
  const [view, setView] = useState<'landing' | 'intake' | 'dashboard'>('landing');

  if (view === 'landing') {
    return <LandingPage onNavigate={(v: string) => setView(v as any)} />;
  }

  return (
    <div className="min-h-screen bg-gray-100 font-sans w-full text-black">
      <nav className="bg-blue-900 text-white p-4 flex justify-between items-center shadow-md">
        <h1 className="text-2xl font-bold cursor-pointer" onClick={() => setView('landing')}>ClaimForge</h1>
        <div className="flex gap-2">
          <button 
            className={`px-4 py-2 rounded font-semibold ${view === 'intake' ? 'bg-blue-700' : 'hover:bg-blue-800'}`}
            onClick={() => setView('intake')}
          >
            Submit Claim
          </button>
          <button 
            className={`px-4 py-2 rounded font-semibold ${view === 'dashboard' ? 'bg-blue-700' : 'hover:bg-blue-800'}`}
            onClick={() => setView('dashboard')}
          >
            Adjuster Dashboard
          </button>
        </div>
      </nav>

      <main className="p-8 max-w-7xl mx-auto">
        {view === 'intake' ? <ClaimIntakeForm /> : <AdjusterDashboard />}
      </main>
    </div>
  );
};

const App: React.FC<ShellAppProps> = (props) => (
	<AppLayout>
		<Content {...props} />
	</AppLayout>
);

export default App;
