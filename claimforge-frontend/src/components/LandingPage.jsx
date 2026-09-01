import React from 'react';
import TiltWrapper from './TiltWrapper';

export default function LandingPage({ setView }) {
  return (
    <div className="min-h-screen bg-slate-100 overflow-hidden relative">
      {/* Background decorations */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-500/10 rounded-full blur-[100px] pointer-events-none"></div>
      
      {/* Navbar Mock */}
      <nav className="p-6 flex justify-between items-center max-w-7xl mx-auto relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl shadow-btn flex items-center justify-center">
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
          </div>
          <span className="text-2xl font-black text-slate-800 tracking-tight">ClaimForge <span className="text-indigo-600">AI</span></span>
        </div>
        <div className="hidden md:flex gap-6 font-bold text-slate-500">
          <a href="#features" className="hover:text-indigo-600 transition-colors">Features</a>
          <a href="#how-it-works" className="hover:text-indigo-600 transition-colors">How it Works</a>
          <a href="#pricing" className="hover:text-indigo-600 transition-colors">Pricing</a>
        </div>
        <button 
          onClick={() => setView('intake')}
          className="px-6 py-2.5 rounded-xl font-black text-white bg-indigo-600 hover:bg-indigo-700 transition-all shadow-btn active:shadow-btn active:translate-y-1"
        >
          Try Demo
        </button>
      </nav>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-6 pt-20 pb-32 relative z-10">
        <div className="text-center max-w-4xl mx-auto mb-20 animate-slide-up">
          <h1 className="text-5xl md:text-7xl font-black text-slate-900 mb-6 tracking-tight leading-tight drop-shadow-sm">
            Triage Claims in <span className="text-indigo-600">Seconds</span>, Not Days
          </h1>
          <p className="text-xl text-slate-500 font-medium mb-10 max-w-2xl mx-auto leading-relaxed">
            The world's most advanced AI engine for field adjusters. Powered by RocketRide pipelines to automatically estimate damage, benchmark repair costs, and detect fraud from a single photo.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button 
              onClick={() => setView('dashboard')}
              className="px-10 py-5 rounded-2xl font-black text-white bg-slate-900 hover:bg-slate-800 transition-all shadow-btn active:shadow-btn active:translate-y-1 text-lg"
            >
              Enter Adjuster Dashboard
            </button>
            <button 
              onClick={() => setView('intake')}
              className="px-10 py-5 rounded-2xl font-black text-slate-800 bg-white border border-slate-200 hover:bg-slate-50 transition-all shadow-btn active:shadow-btn active:translate-y-1 text-lg"
            >
              Submit a Claim
            </button>
          </div>
        </div>

        {/* 3D Feature Cards */}
        <div id="features" className="grid grid-cols-1 md:grid-cols-3 gap-10 perspective-2000">
          <TiltWrapper className="w-full h-full">
            <div className="bg-white p-8 rounded-[2.5rem] shadow-tactile hover:shadow-tactile-hover transition-shadow duration-300 h-full border border-white relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-sky-500/10 rounded-full blur-2xl group-hover:bg-sky-500/20 transition-colors"></div>
              <div className="w-14 h-14 bg-sky-100 text-sky-600 rounded-2xl flex items-center justify-center mb-6 shadow-sunken translate-z-10">
                <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
              </div>
              <h3 className="text-2xl font-black text-slate-800 mb-3 translate-z-10">Instant Vision</h3>
              <p className="text-slate-500 font-medium translate-z-10 leading-relaxed">Upload accident photos and our RocketRide vision models instantly assess severity and affected areas.</p>
            </div>
          </TiltWrapper>

          <TiltWrapper className="w-full h-full">
            <div className="bg-white p-8 rounded-[2.5rem] shadow-tactile hover:shadow-tactile-hover transition-shadow duration-300 h-full border border-white relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl group-hover:bg-amber-500/20 transition-colors"></div>
              <div className="w-14 h-14 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center mb-6 shadow-sunken translate-z-10">
                <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
              </div>
              <h3 className="text-2xl font-black text-slate-800 mb-3 translate-z-10">Fraud Defense</h3>
              <p className="text-slate-500 font-medium translate-z-10 leading-relaxed">Automatically cross-references claims against historical data and weather patterns to flag suspicious activity.</p>
            </div>
          </TiltWrapper>

          <TiltWrapper className="w-full h-full">
            <div className="bg-white p-8 rounded-[2.5rem] shadow-tactile hover:shadow-tactile-hover transition-shadow duration-300 h-full border border-white relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl group-hover:bg-emerald-500/20 transition-colors"></div>
              <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mb-6 shadow-sunken translate-z-10">
                <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              </div>
              <h3 className="text-2xl font-black text-slate-800 mb-3 translate-z-10">Cost Benchmarks</h3>
              <p className="text-slate-500 font-medium translate-z-10 leading-relaxed">Generates line-item repair estimates based on real-world local repair shop data before the adjuster even clicks.</p>
            </div>
          </TiltWrapper>
        </div>
      </main>

      {/* Pricing Mock */}
      <section id="pricing" className="bg-slate-900 py-32 relative z-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black text-white mb-4">Enterprise Grade AI, Predictable Pricing</h2>
            <p className="text-slate-400 text-xl font-medium">Clear cost per run. No surprises.</p>
          </div>
          
          <div className="max-w-md mx-auto">
            <TiltWrapper>
              <div className="bg-slate-800 p-10 rounded-[3rem] shadow-tactile border border-slate-700 text-center relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-purple-500/10"></div>
                <h3 className="text-2xl font-black text-indigo-300 mb-2 translate-z-10 relative">Pay Per Assessment</h3>
                <div className="flex justify-center items-end gap-1 mb-8 translate-z-10 relative">
                  <span className="text-6xl font-black text-white">$0.05</span>
                  <span className="text-slate-400 font-bold mb-2">/ claim</span>
                </div>
                <ul className="space-y-4 mb-10 text-left translate-z-10 relative text-slate-300 font-medium">
                  <li className="flex items-center gap-3"><svg className="w-5 h-5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg> Unlimited API calls</li>
                  <li className="flex items-center gap-3"><svg className="w-5 h-5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg> Batch processing support</li>
                  <li className="flex items-center gap-3"><svg className="w-5 h-5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg> 99.9% uptime SLA</li>
                </ul>
                <button 
                  onClick={() => setView('dashboard')}
                  className="w-full py-4 rounded-2xl font-black text-white bg-indigo-500 hover:bg-indigo-400 transition-all shadow-btn active:shadow-btn active:translate-y-1 translate-z-10 relative text-lg"
                >
                  Start Free Trial
                </button>
              </div>
            </TiltWrapper>
          </div>
        </div>
      </section>
    </div>
  );
}
