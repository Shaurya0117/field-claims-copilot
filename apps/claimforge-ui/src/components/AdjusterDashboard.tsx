import { useState, useEffect } from 'react';

export default function AdjusterDashboard() {
  const [claims, setClaims] = useState<any[]>([]);
  const [selectedClaim, setSelectedClaim] = useState<any>(null);
  const [claimDetails, setClaimDetails] = useState<any>(null);

  useEffect(() => {
    fetch('http://localhost:8000/api/claims')
      .then(r => r.json())
      .then(data => setClaims(data.claims))
      .catch(console.error);
  }, []);

  const viewClaim = async (id: any) => {
    try {
      const res = await fetch(`http://localhost:8000/api/claims/${id}`);
      const data = await res.json();
      setSelectedClaim(id);
      setClaimDetails(data);
    } catch(err) {
      console.error(err);
    }
  };

  const handleReview = async (status: any) => {
    try {
      await fetch(`http://localhost:8000/api/claims/${selectedClaim}/adjuster-review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, notes: '' })
      });
      alert(`Claim ${status}`);
      setClaimDetails((prev: any) => ({
        ...prev,
        recommendation: { ...prev?.recommendation, adjuster_status: status }
      }));
    } catch(err) {
      console.error(err);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-[calc(100vh-8rem)]">
      {/* Left Column: Pending Claims */}
      <div className="lg:col-span-4 flex flex-col h-full bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100 bg-slate-50/50 backdrop-blur-sm z-10 sticky top-0">
          <h2 className="text-xl font-black text-slate-800 flex items-center gap-2">
            <svg className="w-5 h-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            Pending Claims
            <span className="ml-auto bg-indigo-100 text-indigo-700 text-xs py-1 px-2.5 rounded-full font-bold">{claims.length}</span>
          </h2>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
          {claims.length === 0 && (
            <div className="flex flex-col items-center justify-center h-40 text-slate-400">
              <svg className="w-12 h-12 mb-3 text-slate-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p>No claims submitted yet.</p>
            </div>
          )}
          {claims.map((c, i) => (
            <div 
              key={c.id} 
              onClick={() => viewClaim(c.id)}
              className={`p-4 rounded-2xl border transition-all duration-200 cursor-pointer animate-slide-up hover:-translate-y-1 hover:shadow-md
                ${selectedClaim === c.id 
                  ? 'bg-indigo-50 border-indigo-200 shadow-sm' 
                  : 'bg-white border-slate-100 hover:border-indigo-100'}`}
              style={{ animationDelay: `${i * 0.05}s` }}
            >
              <div className="flex justify-between items-start mb-2">
                <div className="font-bold text-slate-800">{c.id}</div>
                <div className="text-xs bg-amber-50 text-amber-600 border border-amber-200 px-2 py-0.5 rounded-full font-semibold">Pending</div>
              </div>
              <div className="flex items-center text-sm text-slate-500 gap-2">
                <span className="truncate">{c.claimant}</span>
                <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                <span className="truncate capitalize">{c.incident_type}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Column: Claim Details */}
      <div className="lg:col-span-8 flex flex-col h-full bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden relative">
        {!claimDetails ? (
          <div className="flex flex-col h-full items-center justify-center text-slate-400 p-8 text-center animate-fade-in">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4 border border-slate-100 shadow-sm">
              <svg className="w-10 h-10 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            </div>
            <p className="text-lg font-medium text-slate-500">Select a claim to review</p>
            <p className="text-sm mt-2 max-w-sm">Review AI assessments, repair estimates, and approve or reject claims efficiently.</p>
          </div>
        ) : (
          <div className="flex flex-col h-full overflow-y-auto custom-scrollbar animate-fade-in">
            {/* Header */}
            <div className="p-8 border-b border-slate-100 bg-slate-50/30 sticky top-0 z-10 backdrop-blur-md flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <h2 className="text-3xl font-black text-slate-800 tracking-tight">{claimDetails.claim.id}</h2>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider
                    ${claimDetails.recommendation?.adjuster_status === 'approved' ? 'bg-emerald-100 text-emerald-700' :
                      claimDetails.recommendation?.adjuster_status === 'rejected' ? 'bg-rose-100 text-rose-700' :
                      'bg-amber-100 text-amber-700'}`}>
                    {claimDetails.recommendation?.adjuster_status || 'Pending Review'}
                  </span>
                </div>
                <p className="text-slate-500 font-medium">
                  {claimDetails.claim.claimant} <span className="mx-2 text-slate-300">|</span> Policy: <span className="text-slate-700">{claimDetails.claim.policy_id}</span>
                </p>
              </div>
              <div className="flex gap-3 w-full md:w-auto">
                <button onClick={() => handleReview('rejected')} className="flex-1 md:flex-none px-6 py-2.5 rounded-xl font-bold text-rose-600 bg-rose-50 border border-rose-200 hover:bg-rose-100 hover:text-rose-700 transition-colors shadow-sm focus:ring-2 focus:ring-rose-500 focus:ring-offset-1">
                  Reject
                </button>
                <button onClick={() => handleReview('approved')} className="flex-1 md:flex-none px-6 py-2.5 rounded-xl font-bold text-white bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 transition-all shadow-md shadow-emerald-200 hover:-translate-y-0.5 focus:ring-2 focus:ring-emerald-500 focus:ring-offset-1">
                  Approve Claim
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="p-8 space-y-6 flex-1">
            
              {/* Evidence & Context (Multi-modal) */}
              <div className="bg-purple-50 border border-purple-200 p-6 rounded-2xl shadow-sm relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <svg className="w-16 h-16 text-purple-600" fill="currentColor" viewBox="0 0 24 24"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/></svg>
                </div>
                <h3 className="font-bold text-purple-800 text-lg mb-4 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-purple-500"></span> Evidence & Context (Multi-modal)
                </h3>
                
                {claimDetails.weather_snapshot && (
                  <div className="mb-4 bg-white/80 p-3 border border-purple-100 rounded-xl text-sm relative z-10">
                    <strong className="text-purple-900">🌤️ Weather Snapshot:</strong> <span className="text-slate-700">{claimDetails.weather_snapshot.conditions}</span>
                    <p className="text-purple-600 italic mt-1 text-xs">{claimDetails.weather_snapshot.match}</p>
                  </div>
                )}

                {claimDetails.evidence_log && (
                  <ul className="space-y-3 text-sm relative z-10">
                    {claimDetails.evidence_log.map((ev: any, i: number) => (
                      <li key={i} className="flex gap-3 bg-white/80 p-3 border border-purple-100 rounded-xl items-center shadow-sm">
                        <span className="text-2xl bg-purple-100 p-2 rounded-lg">
                          {ev.type === 'voice' ? '🎙️' : ev.type === 'document' ? '📄' : '📸'}
                        </span>
                        <div>
                          <strong className="text-slate-800 block mb-0.5">{ev.name}</strong>
                          <p className="text-slate-600">{ev.ai_note}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Assessment Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Damage Assessment */}
                <div className="bg-white border border-rose-100 p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                    <svg className="w-16 h-16 text-rose-600" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L2 22h20L12 2zm0 4.5l6.5 13.5h-13L12 6.5zM11 10v5h2v-5h-2zm0 7v2h2v-2h-2z"/></svg>
                  </div>
                  <h3 className="font-bold text-rose-800 text-lg mb-4 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-rose-500"></span> Damage Assessment
                  </h3>
                  <div className="space-y-3 relative z-10">
                    <div className="flex justify-between items-baseline border-b border-rose-50 pb-2">
                      <span className="text-sm text-slate-500">Severity Score</span>
                      <span className="text-xl font-black text-rose-700">{claimDetails.damage_assessment.severity_score}/10</span>
                    </div>
                    <div className="flex justify-between items-baseline border-b border-rose-50 pb-2">
                      <span className="text-sm text-slate-500">Confidence</span>
                      <span className="font-bold text-slate-700">{claimDetails.damage_assessment.confidence * 100}%</span>
                    </div>
                    <div>
                      <span className="block text-sm text-slate-500 mb-1">AI Reasoning</span>
                      <p className="text-sm text-slate-700 leading-relaxed">{claimDetails.damage_assessment.reasoning}</p>
                    </div>
                  </div>
                </div>

                {/* Fraud Flag */}
                <div className="bg-white border border-amber-100 p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                    <svg className="w-16 h-16 text-amber-600" fill="currentColor" viewBox="0 0 24 24"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 2.18l7 3.12v4.7c0 4.67-3.13 8.97-7 10.02-3.87-1.05-7-5.35-7-10.02v-4.7l7-3.12zM11 7v6h2V7h-2zm0 8v2h2v-2h-2z"/></svg>
                  </div>
                  <h3 className="font-bold text-amber-800 text-lg mb-4 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-500"></span> Fraud Analysis
                  </h3>
                  <div className="space-y-3 relative z-10">
                    <div className="flex justify-between items-baseline border-b border-amber-50 pb-2">
                       <span className="text-sm text-slate-500">Risk Score</span>
                       <span className={`text-xl font-black ${claimDetails.fraud_flag.risk_score > 0.5 ? 'text-rose-600' : 'text-amber-600'}`}>
                         {(claimDetails.fraud_flag.risk_score * 100).toFixed(0)}%
                       </span>
                    </div>
                    {claimDetails.fraud_flag.matched_patterns?.length > 0 && claimDetails.fraud_flag.matched_patterns[0] !== "None" && (
                      <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3 rounded-xl text-sm font-semibold">
                        🚨 {claimDetails.fraud_flag.matched_patterns[0]}
                      </div>
                    )}
                    <div>
                      <span className="block text-sm text-slate-500 mb-1">Explainability Panel</span>
                      <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-100 italic">
                        {claimDetails.fraud_flag.reasoning}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Repair Estimate */}
              <div className="bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 p-1 rounded-2xl shadow-lg text-white">
                <div className="bg-slate-800/50 p-6 rounded-xl">
                  <h3 className="font-bold text-indigo-300 text-lg mb-4 flex items-center gap-2">
                    <svg className="w-5 h-5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
                    Repair Estimate (AI Benchmark)
                  </h3>
                  <div className="flex flex-col md:flex-row gap-8">
                    <div className="md:w-1/3">
                      <p className="text-sm text-slate-400 mb-1">Estimated Total</p>
                      <p className="text-4xl font-black text-white">${claimDetails.repair_estimate.total.toFixed(2)}</p>
                    </div>
                    <div className="md:w-2/3">
                      <p className="text-sm text-slate-400 mb-3 border-b border-slate-700 pb-2">Line Items Breakdown</p>
                      <ul className="space-y-2">
                        {claimDetails.repair_estimate.line_items.map((li: any, i: number) => (
                          <li key={i} className="flex justify-between items-center text-sm bg-slate-700/30 py-2 px-3 rounded-lg">
                            <span className="text-slate-200">{li.description}</span>
                            <span className="font-bold text-white">${li.cost.toFixed(2)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              {/* Next Steps */}
              <div className="bg-white border border-indigo-100 p-6 rounded-2xl shadow-sm">
                <h3 className="font-bold text-indigo-900 text-lg mb-6 flex items-center gap-2">
                  <svg className="w-5 h-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                  Recommended Next Steps
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Automated Call Stub */}
                  <div className="bg-indigo-50/50 p-5 rounded-xl border border-indigo-100/50 hover:bg-indigo-50 transition-colors">
                    <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center mb-3">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                    </div>
                    <h4 className="font-bold text-slate-800 mb-1">Automated Follow-up Call</h4>
                    <p className="text-sm text-slate-500 mb-4 leading-relaxed">Initiate an AI voice agent call to the claimant to gather missing information or clarify details.</p>
                    <button 
                      onClick={() => alert('Initiating AI voice agent call to claimant... (Stub)')}
                      className="w-full bg-indigo-600 text-white px-4 py-2.5 rounded-lg font-bold hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-200"
                    >
                      Initiate Call
                    </button>
                  </div>

                  {/* Inspection Booking */}
                  <div className="bg-sky-50/50 p-5 rounded-xl border border-sky-100/50 hover:bg-sky-50 transition-colors">
                    <div className="w-10 h-10 bg-sky-100 text-sky-600 rounded-lg flex items-center justify-center mb-3">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    </div>
                    <h4 className="font-bold text-slate-800 mb-1">Schedule Field Inspection</h4>
                    <p className="text-sm text-slate-500 mb-4 leading-relaxed">Book an in-person or virtual inspection for the damaged property.</p>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input 
                        type="datetime-local" 
                        className="border border-slate-200 p-2.5 rounded-lg flex-1 text-sm bg-white focus:ring-2 focus:ring-sky-500 outline-none"
                      />
                      <button 
                        onClick={() => alert('Inspection scheduled. (Stub)')}
                        className="bg-sky-600 text-white px-5 py-2.5 rounded-lg font-bold hover:bg-sky-700 transition-colors shadow-sm shadow-sky-200 whitespace-nowrap"
                      >
                        Book Now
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
