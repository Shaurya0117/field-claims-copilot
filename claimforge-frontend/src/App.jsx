import { useState } from 'react';
import ClaimIntakeForm from './components/ClaimIntakeForm';
import AdjusterDashboard from './components/AdjusterDashboard';
import LandingPage from './components/LandingPage';

function App() {
  const [view, setView] = useState('home');

  if (view === 'home') {
    return <LandingPage setView={setView} />;
  }

  return (
    <div className="min-h-screen font-sans bg-slate-50 selection:bg-indigo-200 selection:text-indigo-900">
      {/* Modern Glassmorphic Navbar */}
      <nav className="sticky top-0 z-50 glass-panel border-b border-white/50 shadow-sm px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity" onClick={() => setView('home')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-200">
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <h1 className="text-2xl font-black text-slate-800 tracking-tight">Claim<span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-purple-600">Forge</span></h1>
          </div>
          <div className="flex gap-2 p-1 bg-slate-200/50 rounded-lg border border-white/50 backdrop-blur-sm">
            <button 
              className={`px-5 py-2 rounded-md font-medium text-sm transition-all duration-300 ${view === 'home' ? 'bg-white text-indigo-700 shadow-sm border border-slate-200/50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'}`}
              onClick={() => setView('home')}
            >
              Home
            </button>
            <button 
              className={`px-5 py-2 rounded-md font-medium text-sm transition-all duration-300 ${view === 'intake' ? 'bg-white text-indigo-700 shadow-sm border border-slate-200/50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'}`}
              onClick={() => setView('intake')}
            >
              Submit Claim
            </button>
            <button 
              className={`px-5 py-2 rounded-md font-medium text-sm transition-all duration-300 ${view === 'dashboard' ? 'bg-white text-indigo-700 shadow-sm border border-slate-200/50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'}`}
              onClick={() => setView('dashboard')}
            >
              Adjuster Dashboard
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto p-6 md:p-8 lg:p-12 animate-fade-in">
        {view === 'intake' ? <ClaimIntakeForm /> : <AdjusterDashboard />}
      </main>
    </div>
  );
}

export default App;
