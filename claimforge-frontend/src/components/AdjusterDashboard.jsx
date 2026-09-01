import { useState, useEffect } from 'react';
import TiltWrapper from './TiltWrapper';

export default function AdjusterDashboard() {
  const [claims, setClaims] = useState([]);
  const [selectedClaim, setSelectedClaim] = useState(null);
  const [claimDetails, setClaimDetails] = useState(null);

  useEffect(() => {
    fetch('http://localhost:8000/api/claims')
      .then(r => r.json())
      .then(data => setClaims(data.claims))
      .catch(console.error);
  }, []);

  const viewClaim = async (id) => {
    try {
      const res = await fetch(`http://localhost:8000/api/claims/${id}`);
      const data = await res.json();
      setSelectedClaim(id);
      setClaimDetails(data);
    } catch(err) {
      console.error(err);
    }
  };

  const handleReview = async (status) => {
    try {
      await fetch(`http://localhost:8000/api/claims/${selectedClaim}/adjuster-review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, notes: '' })
      });
      alert(`Claim ${status}`);
      setClaimDetails(prev => ({
        ...prev,
        recommendation: { ...prev.recommendation, adjuster_status: status }
      }));
    } catch(err) {
      console.error(err);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 h-[calc(100vh-8rem)] p-4">
      {/* Left Column: Pending Claims */}
      <div className="lg:col-span-4 flex flex-col h-full bg-slate-100 rounded-[2.5rem] shadow-sunken border border-slate-200 overflow-hidden relative z-0">
        <div className="p-6 border-b border-slate-200 bg-slate-100/80 backdrop-blur-md z-10 sticky top-0 shadow-sm">
          <h2 className="text-xl font-black text-slate-800 flex items-center gap-2 drop-shadow-sm">
            <svg className="w-6 h-6 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            Pending Claims
            <span className="ml-auto bg-white text-indigo-700 text-sm py-1 px-3 rounded-full font-black shadow-sm border border-slate-200">{claims.length}</span>
          </h2>
        </div>
        <div className="flex-1 overflow-y-auto p-5 space-y-4 custom-scrollbar">
          {claims.length === 0 && (
            <div className="flex flex-col items-center justify-center h-40 text-slate-400">
              <p className="font-bold">No claims submitted yet.</p>
            </div>
          )}
          {claims.map((c, i) => (
            <div 
              key={c.id} 
              onClick={() => viewClaim(c.id)}
              className={`p-5 rounded-2xl transition-all duration-200 cursor-pointer animate-slide-up hover:-translate-y-1 relative
                ${selectedClaim === c.id 
                  ? 'bg-indigo-600 shadow-tactile text-white border border-indigo-500 z-10 scale-[1.02]' 
                  : 'bg-white shadow-sm border border-slate-200 hover:shadow-md text-slate-700 hover:border-indigo-200'}`}
              style={{ animationDelay: `${i * 0.05}s` }}
            >
              <div className="flex justify-between items-start mb-2">
                <div className={`font-black text-lg ${selectedClaim === c.id ? 'text-white' : 'text-slate-800'}`}>{c.id}</div>
                <div className={`text-xs px-3 py-1 rounded-full font-bold shadow-sm ${selectedClaim === c.id ? 'bg-indigo-500 text-white' : 'bg-slate-100 text-slate-500 border border-slate-200'}`}>Pending</div>
              </div>
              <div className={`flex items-center text-sm font-medium gap-2 ${selectedClaim === c.id ? 'text-indigo-200' : 'text-slate-500'}`}>
                <span className="truncate">{c.claimant}</span>
                <span className={`w-1.5 h-1.5 rounded-full ${selectedClaim === c.id ? 'bg-indigo-400' : 'bg-slate-300'}`}></span>
                <span className="truncate capitalize">{c.incident_type}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Column: Claim Details */}
      <div className="lg:col-span-8 h-full relative z-10 perspective-2000">
        {!claimDetails ? (
          <div className="flex flex-col h-full items-center justify-center text-slate-400 p-8 text-center animate-fade-in bg-white rounded-[3rem] shadow-tactile border border-white">
            <div className="w-24 h-24 bg-slate-50 rounded-3xl flex items-center justify-center mb-6 shadow-sunken border border-slate-200">
              <svg className="w-12 h-12 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            </div>
            <p className="text-xl font-black text-slate-600 mb-2">Select a claim to review</p>
            <p className="text-base font-medium max-w-sm">Review AI assessments, repair estimates, and physical evidence.</p>
          </div>
        ) : (
          <div className="flex flex-col h-full bg-white rounded-[3rem] shadow-tactile border border-white overflow-hidden animate-fade-in preserve-3d">
            {/* Header */}
            <div className="p-8 pb-6 border-b border-slate-100 bg-slate-50/50 z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-sm">
              <div className="translate-z-10 transition-transform">
                <div className="flex items-center gap-4 mb-2">
                  <h2 className="text-4xl font-black text-slate-900 tracking-tight drop-shadow-sm">{claimDetails.claim.id}</h2>
                  <span className={`px-4 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider shadow-sm border
                    ${claimDetails.recommendation?.adjuster_status === 'approved' ? 'bg-emerald-100 text-emerald-800 border-emerald-200' :
                      claimDetails.recommendation?.adjuster_status === 'rejected' ? 'bg-rose-100 text-rose-800 border-rose-200' :
                      'bg-amber-100 text-amber-800 border-amber-200'}`}>
                    {claimDetails.recommendation?.adjuster_status || 'Pending Review'}
                  </span>
                </div>
                <p className="text-slate-500 font-bold text-lg">
                  {claimDetails.claim.claimant} <span className="mx-3 text-slate-300">|</span> Policy: <span className="text-slate-800">{claimDetails.claim.policy_id}</span>
                </p>
              </div>
              <div className="flex gap-4 w-full md:w-auto translate-z-10 transition-transform">
                <button onClick={() => handleReview('rejected')} className="flex-1 md:flex-none px-8 py-3 rounded-2xl font-black text-rose-600 bg-white border-2 border-rose-200 hover:bg-rose-50 hover:border-rose-300 transition-all shadow-btn active:shadow-btn active:translate-y-1 focus:outline-none">
                  REJECT
                </button>
                <button onClick={() => handleReview('approved')} className="flex-1 md:flex-none px-8 py-3 rounded-2xl font-black text-white bg-emerald-500 border-t border-emerald-400 transition-all shadow-btn active:shadow-btn active:translate-y-1 focus:outline-none">
                  APPROVE CLAIM
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="p-8 space-y-8 flex-1 overflow-y-auto custom-scrollbar bg-slate-50">
              
              {/* Assessment Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                
                {/* Damage Assessment 3D Card */}
                <TiltWrapper className="w-full h-full">
                  <div className="bg-white border-t border-l border-white p-8 rounded-3xl shadow-tactile hover:shadow-tactile-hover transition-shadow duration-300 h-full relative z-10 overflow-hidden">
                    <div className="absolute -top-10 -right-10 w-40 h-40 bg-rose-500/10 rounded-full blur-3xl"></div>
                    <h3 className="font-black text-rose-600 text-xl mb-6 flex items-center gap-3 translate-z-10">
                      <div className="w-10 h-10 rounded-xl bg-rose-100 shadow-sunken flex items-center justify-center">
                        <svg className="w-5 h-5 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                      </div>
                      Damage Analysis
                    </h3>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center bg-slate-50 p-4 rounded-2xl shadow-sunken translate-z-20">
                        <span className="text-sm font-bold text-slate-500">Severity Score</span>
                        <span className="text-3xl font-black text-rose-600 drop-shadow-sm">{claimDetails.damage_assessment.severity_score}<span className="text-lg text-rose-300">/10</span></span>
                      </div>
                      <div className="flex justify-between items-center bg-slate-50 p-4 rounded-2xl shadow-sunken translate-z-20">
                        <span className="text-sm font-bold text-slate-500">Confidence</span>
                        <span className="text-xl font-black text-slate-800">{claimDetails.damage_assessment.confidence * 100}%</span>
                      </div>
                      <div className="pt-2 translate-z-10">
                        <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">AI Reasoning</span>
                        <p className="text-sm font-medium text-slate-700 leading-relaxed bg-white p-4 rounded-2xl shadow-sm border border-slate-100">{claimDetails.damage_assessment.reasoning}</p>
                      </div>
                    </div>
                  </div>
                </TiltWrapper>

                {/* Fraud Flag 3D Card */}
                <TiltWrapper className="w-full h-full">
                  <div className="bg-white border-t border-l border-white p-8 rounded-3xl shadow-tactile hover:shadow-tactile-hover transition-shadow duration-300 h-full relative z-10 overflow-hidden">
                    <div className="absolute -top-10 -right-10 w-40 h-40 bg-amber-500/10 rounded-full blur-3xl"></div>
                    <h3 className="font-black text-amber-600 text-xl mb-6 flex items-center gap-3 translate-z-10">
                      <div className="w-10 h-10 rounded-xl bg-amber-100 shadow-sunken flex items-center justify-center">
                        <svg className="w-5 h-5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                      </div>
                      Fraud Detector
                    </h3>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center bg-slate-50 p-4 rounded-2xl shadow-sunken translate-z-20">
                        <span className="text-sm font-bold text-slate-500">Risk Level</span>
                        <span className={`text-3xl font-black drop-shadow-sm ${claimDetails.fraud_flag.risk_score > 5 ? 'text-rose-600' : 'text-amber-500'}`}>
                          {claimDetails.fraud_flag.risk_score}<span className="text-lg opacity-50">/10</span>
                        </span>
                      </div>
                      <div className="pt-2 translate-z-10">
                        <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Flag Details</span>
                        <p className="text-sm font-medium text-slate-700 leading-relaxed bg-white p-4 rounded-2xl shadow-sm border border-slate-100">{claimDetails.fraud_flag.reasoning}</p>
                      </div>
                    </div>
                  </div>
                </TiltWrapper>

              </div>

              {/* Repair Estimate 3D Strip */}
              <TiltWrapper>
                <div className="bg-slate-900 border border-slate-700 p-8 rounded-3xl shadow-tactile text-white relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 mix-blend-overlay"></div>
                  <div className="relative z-10 translate-z-10">
                    <h3 className="font-black text-indigo-300 text-xl mb-6 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-800 shadow-sunken flex items-center justify-center">
                        <svg className="w-5 h-5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                      </div>
                      Repair Estimate Benchmark
                    </h3>
                    <div className="flex flex-col md:flex-row gap-10 items-center">
                      <div className="md:w-1/3 bg-slate-800 p-6 rounded-2xl shadow-sunken text-center translate-z-20 w-full">
                        <p className="text-sm font-bold text-slate-400 mb-2 uppercase tracking-wider">Total Est. Cost</p>
                        <p className="text-5xl font-black text-white drop-shadow-md">${claimDetails.repair_estimate.total.toFixed(2)}</p>
                      </div>
                      <div className="md:w-2/3 w-full translate-z-10">
                        <ul className="space-y-3">
                          {claimDetails.repair_estimate.line_items.map((li, i) => (
                            <li key={i} className="flex justify-between items-center bg-slate-800/50 p-4 rounded-xl shadow-sm border border-slate-700/50 hover:bg-slate-700 transition-colors">
                              <span className="font-bold text-slate-200">{li.description}</span>
                              <span className="font-black text-indigo-200">${li.cost.toFixed(2)}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </TiltWrapper>

              {/* Next Steps */}
              <div className="pt-4">
                <h3 className="font-black text-slate-800 text-xl mb-6 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white shadow-sm border border-slate-200 flex items-center justify-center">
                    <svg className="w-5 h-5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                  </div>
                  Recommended Actions
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Automated Call Stub */}
                  <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
                    <h4 className="font-black text-slate-800 mb-2 text-lg">AI Follow-up Call</h4>
                    <p className="text-sm font-medium text-slate-500 mb-6">Initiate an AI voice agent call to gather missing info.</p>
                    <button 
                      onClick={() => alert('Initiating AI voice agent call...')}
                      className="w-full bg-slate-800 text-white px-4 py-4 rounded-2xl font-black shadow-btn active:shadow-btn active:translate-y-1 transition-all"
                    >
                      INITIATE CALL
                    </button>
                  </div>

                  {/* Inspection Booking */}
                  <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
                    <h4 className="font-black text-slate-800 mb-2 text-lg">Field Inspection</h4>
                    <p className="text-sm font-medium text-slate-500 mb-6">Book an in-person or virtual inspection.</p>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <input 
                        type="datetime-local" 
                        className="bg-slate-100 p-3 rounded-2xl flex-1 text-sm font-bold text-slate-700 shadow-sunken outline-none border border-transparent focus:border-slate-300"
                      />
                      <button 
                        onClick={() => alert('Inspection scheduled.')}
                        className="bg-slate-800 text-white px-6 py-3 rounded-2xl font-black shadow-btn active:shadow-btn active:translate-y-1 transition-all"
                      >
                        BOOK
                      </button>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}
      </div>
    </div>
  );
}
