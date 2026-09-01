import { useState, useEffect } from 'react';

export default function AdjusterDashboard() {
  const [claims, setClaims] = useState<any[]>([]);
  const [selectedClaim, setSelectedClaim] = useState<any>(null);
  const [claimDetails, setClaimDetails] = useState<any>(null);
  const [sortBy, setSortBy] = useState<string>('fraud_risk');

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

  const sortedClaims = [...claims].sort((a, b) => {
    if (sortBy === 'fraud_risk') return b.fraud_risk - a.fraud_risk;
    if (sortBy === 'claim_value') return b.claim_value - a.claim_value;
    if (sortBy === 'sla') return a.sla_remaining_hours - b.sla_remaining_hours;
    return 0;
  });

  const riskBadge = (score: number) => {
    if (score > 0.7) return { label: 'High Risk', cls: 'bg-rose-100 text-rose-700 border-rose-200' };
    if (score > 0.3) return { label: 'Medium', cls: 'bg-amber-100 text-amber-700 border-amber-200' };
    return { label: 'Low Risk', cls: 'bg-emerald-100 text-emerald-700 border-emerald-200' };
  };

  const routeBadge = (route: string) => {
    if (route === 'escalated') return { label: '⚡ Escalated', cls: 'bg-rose-50 text-rose-600' };
    if (route === 'fast_track') return { label: '🚀 Fast-Track', cls: 'bg-emerald-50 text-emerald-600' };
    return { label: '📋 Standard', cls: 'bg-slate-50 text-slate-600' };
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-[calc(100vh-8rem)]">
      {/* Left Column: Multi-Claim Queue */}
      <div className="lg:col-span-4 flex flex-col h-full bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100 bg-slate-50/50 backdrop-blur-sm z-10 sticky top-0">
          <h2 className="text-xl font-black text-slate-800 flex items-center gap-2 mb-3">
            <svg className="w-5 h-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            Claims Queue
            <span className="ml-auto bg-indigo-100 text-indigo-700 text-xs py-1 px-2.5 rounded-full font-bold">{claims.length}</span>
          </h2>
          {/* Sort Controls */}
          <div className="flex gap-1.5">
            {[
              { key: 'fraud_risk', label: '🚨 Fraud' },
              { key: 'claim_value', label: '💰 Value' },
              { key: 'sla', label: '⏱️ SLA' },
            ].map(s => (
              <button key={s.key} onClick={() => setSortBy(s.key)}
                className={`text-xs px-3 py-1.5 rounded-lg font-bold transition-all ${sortBy === s.key ? 'bg-indigo-600 text-white shadow-sm' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>
                {s.label}
              </button>
            ))}
          </div>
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
          {sortedClaims.map((c, i) => {
            const risk = riskBadge(c.fraud_risk);
            const route = routeBadge(c.routing?.route);
            return (
            <div 
              key={c.id} 
              onClick={() => viewClaim(c.id)}
              className={`p-4 rounded-2xl border transition-all duration-200 cursor-pointer hover:-translate-y-1 hover:shadow-md
                ${selectedClaim === c.id 
                  ? 'bg-indigo-50 border-indigo-200 shadow-sm' 
                  : 'bg-white border-slate-100 hover:border-indigo-100'}`}
            >
              <div className="flex justify-between items-start mb-2">
                <div className="font-bold text-slate-800">{c.id}</div>
                <div className={`text-xs px-2 py-0.5 rounded-full font-semibold border ${risk.cls}`}>{risk.label}</div>
              </div>
              <div className="flex items-center text-sm text-slate-500 gap-2 mb-2">
                <span className="truncate">{c.claimant}</span>
                <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                <span className="truncate capitalize">{c.incident_type}</span>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`text-xs px-2 py-0.5 rounded-md font-semibold ${route.cls}`}>{route.label}</span>
                <span className="text-xs text-slate-400 font-mono">${c.claim_value?.toFixed(0)}</span>
                {c.duplicate_count > 0 && (
                  <span className="text-xs bg-rose-50 text-rose-600 px-2 py-0.5 rounded-md font-semibold border border-rose-200">⚠ Dupe</span>
                )}
                <span className="text-xs text-slate-400 ml-auto">SLA: {c.sla_remaining_hours}h</span>
              </div>
            </div>
          )})}
        </div>
      </div>

      {/* Right Column: Claim Details */}
      <div className="lg:col-span-8 flex flex-col h-full bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden relative">
        {!claimDetails ? (
          <div className="flex flex-col h-full items-center justify-center text-slate-400 p-8 text-center">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4 border border-slate-100 shadow-sm">
              <svg className="w-10 h-10 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            </div>
            <p className="text-lg font-medium text-slate-500">Select a claim to review</p>
            <p className="text-sm mt-2 max-w-sm">Claims are sorted by fraud risk. Review AI assessments, repair estimates, and approve or reject claims efficiently.</p>
          </div>
        ) : (
          <div className="flex flex-col h-full overflow-y-auto custom-scrollbar">
            {/* Header */}
            <div className="p-8 border-b border-slate-100 bg-slate-50/30 sticky top-0 z-10 backdrop-blur-md flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <div className="flex items-center gap-3 mb-1 flex-wrap">
                  <h2 className="text-3xl font-black text-slate-800 tracking-tight">{claimDetails.claim.id}</h2>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider
                    ${claimDetails.recommendation?.adjuster_status === 'approved' ? 'bg-emerald-100 text-emerald-700' :
                      claimDetails.recommendation?.adjuster_status === 'rejected' ? 'bg-rose-100 text-rose-700' :
                      'bg-amber-100 text-amber-700'}`}>
                    {claimDetails.recommendation?.adjuster_status || 'Pending Review'}
                  </span>
                  {claimDetails.routing && (
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      claimDetails.routing.route === 'escalated' ? 'bg-rose-50 text-rose-600 border border-rose-200' :
                      claimDetails.routing.route === 'fast_track' ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' :
                      'bg-slate-100 text-slate-600'}`}>
                      {claimDetails.routing.route === 'escalated' ? '⚡ Escalated' : claimDetails.routing.route === 'fast_track' ? '🚀 Fast-Track' : '📋 Standard'}
                    </span>
                  )}
                </div>
                <p className="text-slate-500 font-medium">
                  {claimDetails.claim.claimant} <span className="mx-2 text-slate-300">|</span> Policy: <span className="text-slate-700">{claimDetails.claim.policy_id}</span>
                </p>
                {claimDetails.routing && (
                  <p className="text-xs text-slate-400 mt-1">Assigned to: <span className="font-semibold text-slate-600">{claimDetails.routing.assigned_to}</span> — {claimDetails.routing.reason}</p>
                )}
              </div>
              <div className="flex gap-3 w-full md:w-auto">
                <button onClick={() => handleReview('rejected')} className="flex-1 md:flex-none px-6 py-2.5 rounded-xl font-bold text-rose-600 bg-rose-50 border border-rose-200 hover:bg-rose-100 hover:text-rose-700 transition-colors shadow-sm">
                  Reject
                </button>
                <button onClick={() => handleReview('approved')} className="flex-1 md:flex-none px-6 py-2.5 rounded-xl font-bold text-white bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 transition-all shadow-md shadow-emerald-200 hover:-translate-y-0.5">
                  Approve Claim
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="p-8 space-y-6 flex-1">

              {/* Duplicate / Related Claims Alert */}
              {claimDetails.duplicate_claims && claimDetails.duplicate_claims.length > 0 && (
                <div className="bg-rose-50 border-2 border-rose-300 p-5 rounded-2xl shadow-sm animate-pulse-slow">
                  <h3 className="font-bold text-rose-800 text-lg mb-3 flex items-center gap-2">
                    🚨 Duplicate / Related Claims Detected
                  </h3>
                  <div className="space-y-2">
                    {claimDetails.duplicate_claims.map((d: any, i: number) => (
                      <div key={i} className="bg-white border border-rose-200 p-3 rounded-xl text-sm flex items-center gap-3">
                        <span className="bg-rose-100 text-rose-700 p-2 rounded-lg font-bold text-xs">{d.related_claim_id}</span>
                        <div>
                          <p className="font-semibold text-slate-800">{d.match_reason}: {d.claimant}</p>
                          <p className="text-slate-500 text-xs">Location: {d.location} — Type: {d.incident_type}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Explainability Panel */}
              {claimDetails.explainability && (
                <div className="bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-200 p-6 rounded-2xl shadow-sm">
                  <h3 className="font-bold text-indigo-800 text-lg mb-1 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-indigo-500"></span> Why This Score — AI Explainability
                  </h3>
                  <p className="text-sm text-indigo-600 mb-4">{claimDetails.explainability.summary}</p>
                  <div className="space-y-2">
                    {claimDetails.explainability.factors.map((f: any, i: number) => (
                      <div key={i} className="bg-white/80 border border-indigo-100 p-3 rounded-xl text-sm flex items-start gap-3">
                        <span className={`shrink-0 text-xs font-bold px-2 py-1 rounded-md ${
                          f.impact === 'high' ? 'bg-rose-100 text-rose-700' :
                          f.impact === 'medium' ? 'bg-amber-100 text-amber-700' :
                          'bg-emerald-100 text-emerald-700'
                        }`}>{f.impact.toUpperCase()}</span>
                        <div>
                          <p className="font-semibold text-slate-800">{f.factor}</p>
                          <p className="text-slate-600 text-xs mt-0.5">{f.detail}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            
              {/* Evidence & Context (Multi-modal) */}
              <div className="bg-purple-50 border border-purple-200 p-6 rounded-2xl shadow-sm relative overflow-hidden group">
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
                  <h3 className="font-bold text-amber-800 text-lg mb-4 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-500"></span> Fraud Analysis
                  </h3>
                  <div className="space-y-3 relative z-10">
                    <div className="flex justify-between items-baseline border-b border-amber-50 pb-2">
                       <span className="text-sm text-slate-500">Risk Score</span>
                       <span className={`text-xl font-black ${claimDetails.fraud_flag.risk_score > 0.5 ? 'text-rose-600' : 'text-emerald-600'}`}>
                         {(claimDetails.fraud_flag.risk_score * 100).toFixed(0)}%
                       </span>
                    </div>
                    {claimDetails.fraud_flag.matched_patterns?.length > 0 && claimDetails.fraud_flag.matched_patterns[0] !== "None" && (
                      <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3 rounded-xl text-sm font-semibold">
                        🚨 {claimDetails.fraud_flag.matched_patterns[0]}
                      </div>
                    )}
                    <div>
                      <span className="block text-sm text-slate-500 mb-1">AI Reasoning</span>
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

              {/* Vendor Suggestions */}
              {claimDetails.vendor_suggestions && (
                <div className="bg-white border border-teal-100 p-6 rounded-2xl shadow-sm">
                  <h3 className="font-bold text-teal-800 text-lg mb-4 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-teal-500"></span> Recommended Repair Vendors
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {claimDetails.vendor_suggestions.map((v: any, i: number) => (
                      <div key={i} className="bg-teal-50/50 border border-teal-100 p-4 rounded-xl hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-bold text-slate-800 text-sm">{v.name}</h4>
                          <span className="text-xs bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded font-bold">⭐ {v.rating}</span>
                        </div>
                        <p className="text-xs text-slate-500 mb-2">{v.specialty}</p>
                        <div className="flex justify-between text-xs text-slate-600">
                          <span>📍 {v.distance_mi} mi</span>
                          <span>🕐 {v.turnaround_days} days</span>
                          <span className={`font-bold ${v.avg_cost_vs_benchmark.startsWith('-') ? 'text-emerald-600' : 'text-rose-600'}`}>{v.avg_cost_vs_benchmark}</span>
                        </div>
                        <button className="mt-3 w-full text-xs bg-teal-600 text-white py-2 rounded-lg font-bold hover:bg-teal-700 transition-colors">Refer Claimant</button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Next Steps */}
              <div className="bg-white border border-indigo-100 p-6 rounded-2xl shadow-sm">
                <h3 className="font-bold text-indigo-900 text-lg mb-6 flex items-center gap-2">
                  <svg className="w-5 h-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                  Recommended Next Steps
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-indigo-50/50 p-5 rounded-xl border border-indigo-100/50 hover:bg-indigo-50 transition-colors">
                    <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center mb-3">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                    </div>
                    <h4 className="font-bold text-slate-800 mb-1">Automated Follow-up Call</h4>
                    <p className="text-sm text-slate-500 mb-4 leading-relaxed">Initiate an AI voice agent call to the claimant to gather missing information.</p>
                    <button 
                      onClick={() => alert('Initiating AI voice agent call to claimant...')}
                      className="w-full bg-indigo-600 text-white px-4 py-2.5 rounded-lg font-bold hover:bg-indigo-700 transition-colors shadow-sm">
                      Initiate Call
                    </button>
                  </div>

                  <div className="bg-sky-50/50 p-5 rounded-xl border border-sky-100/50 hover:bg-sky-50 transition-colors">
                    <div className="w-10 h-10 bg-sky-100 text-sky-600 rounded-lg flex items-center justify-center mb-3">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    </div>
                    <h4 className="font-bold text-slate-800 mb-1">Schedule Field Inspection</h4>
                    <p className="text-sm text-slate-500 mb-4 leading-relaxed">Book an in-person or virtual inspection for the damaged property.</p>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input type="datetime-local" className="border border-slate-200 p-2.5 rounded-lg flex-1 text-sm bg-white outline-none" />
                      <button onClick={() => alert('Inspection scheduled.')} className="bg-sky-600 text-white px-5 py-2.5 rounded-lg font-bold hover:bg-sky-700 transition-colors shadow-sm whitespace-nowrap">
                        Book Now
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Notifications Log */}
              {claimDetails.notifications && claimDetails.notifications.length > 0 && (
                <div className="bg-white border border-sky-100 p-6 rounded-2xl shadow-sm">
                  <h3 className="font-bold text-sky-800 text-lg mb-4 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-sky-500"></span> SMS / Email Notifications
                  </h3>
                  <div className="space-y-2">
                    {claimDetails.notifications.map((n: any, i: number) => (
                      <div key={i} className="flex items-start gap-3 bg-sky-50/50 border border-sky-100 p-3 rounded-xl text-sm">
                        <span className="text-lg">{n.channel === 'sms' ? '📱' : '📧'}</span>
                        <div className="flex-1">
                          <p className="text-slate-700">{n.message}</p>
                          <p className="text-xs text-slate-400 mt-1">{n.timestamp} — <span className="text-emerald-600 font-semibold">{n.status}</span></p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Audit Log */}
              {claimDetails.audit_log && claimDetails.audit_log.length > 0 && (
                <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm">
                  <h3 className="font-bold text-slate-800 text-lg mb-4 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-slate-500"></span> Compliance Audit Trail
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-left text-xs text-slate-400 uppercase tracking-wider border-b border-slate-100">
                          <th className="pb-2 pr-4">Timestamp</th>
                          <th className="pb-2 pr-4">Action</th>
                          <th className="pb-2 pr-4">Actor</th>
                          <th className="pb-2">Details</th>
                        </tr>
                      </thead>
                      <tbody>
                        {claimDetails.audit_log.map((a: any, i: number) => (
                          <tr key={i} className="border-b border-slate-50">
                            <td className="py-2 pr-4 text-xs text-slate-400 font-mono whitespace-nowrap">{a.timestamp}</td>
                            <td className="py-2 pr-4 font-semibold text-slate-700">{a.action}</td>
                            <td className="py-2 pr-4 text-slate-500">{a.actor}</td>
                            <td className="py-2 text-slate-600">{a.details}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

            </div>
          </div>
        )}
      </div>
    </div>
  );
}
