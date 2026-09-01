import { useState } from 'react';

export default function LandingPage({ onNavigate }: { onNavigate: (view: string) => void }) {
  const [activeFeature, setActiveFeature] = useState(0);

  const stats = [
    { value: '$80B+', label: 'Lost to fraud annually' },
    { value: '14 days', label: 'Avg. claim processing time' },
    { value: '94%', label: 'AI confidence score' },
    { value: '<2 min', label: 'ClaimForge processing' },
  ];

  const features = [
    {
      icon: '🔍',
      title: 'Multi-Modal AI Analysis',
      desc: 'Vision AI analyzes photos, NLP parses documents, and speech-to-text processes voicemails — all in one unified pipeline.',
      details: ['Photo damage detection (96% accuracy)', 'Police report NLP parsing', 'Voicemail transcription & sentiment', 'NOAA weather cross-referencing']
    },
    {
      icon: '🚨',
      title: 'Smart Fraud Detection',
      desc: 'Duplicate claim detection, address matching, and pattern analysis catch fraud before it costs you.',
      details: ['Same-address duplicate filing alerts', 'Cross-claim pattern matching', 'Weather data verification', 'Explainability panel for every flag']
    },
    {
      icon: '⚡',
      title: 'Confidence-Based Routing',
      desc: 'Low-confidence claims auto-escalate. High-confidence + low-value claims fast-track. No bottlenecks.',
      details: ['Auto-escalate to senior adjusters', 'Fast-track eligible claims', 'SLA-based priority queuing', 'Round-robin load balancing']
    },
    {
      icon: '🏪',
      title: 'Vendor Referral Network',
      desc: 'Once estimates are generated, suggest pre-vetted local repair vendors — an extra revenue stream.',
      details: ['Location-based vendor matching', 'Cost benchmark comparison', 'Rating & turnaround data', 'Referral commission tracking']
    },
    {
      icon: '📋',
      title: 'Compliance Audit Trail',
      desc: 'Every AI decision and human override is timestamped and logged. Built for regulated industries.',
      details: ['Timestamped decision log', 'Human override tracking', 'SOX & DOI compliant', 'Exportable audit reports']
    },
    {
      icon: '📱',
      title: 'SMS & Email Notifications',
      desc: 'Claimants are notified at every stage — submission, review, approval, and settlement.',
      details: ['Real-time SMS updates', 'Email confirmations', 'Status tracker for claimants', 'Adjuster action alerts']
    },
  ];

  return (
    <div className="min-h-screen bg-white text-slate-800">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-950 via-indigo-950 to-purple-950"></div>
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 25% 50%, rgba(99,102,241,0.3) 0%, transparent 50%), radial-gradient(circle at 75% 50%, rgba(168,85,247,0.2) 0%, transparent 50%)' }}></div>
        
        <div className="relative max-w-7xl mx-auto px-6 py-24 md:py-32">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5 mb-8">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="text-sm text-white/80 font-medium">Powered by RocketRide AI Pipeline</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-black text-white leading-tight tracking-tight mb-6">
              Claims processing<br/>
              <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">at AI speed.</span>
            </h1>
            
            <p className="text-xl text-white/70 max-w-xl leading-relaxed mb-10">
              ClaimForge is an AI-powered claims copilot that detects fraud, assesses damage, and routes claims intelligently — reducing processing time from weeks to minutes.
            </p>
            
            <div className="flex flex-wrap gap-4">
              <button onClick={() => onNavigate('intake')} className="px-8 py-4 bg-white text-indigo-900 rounded-xl font-black text-lg hover:bg-indigo-50 transition-all shadow-lg shadow-black/20 hover:-translate-y-1">
                Submit a Claim →
              </button>
              <button onClick={() => onNavigate('dashboard')} className="px-8 py-4 bg-white/10 backdrop-blur-sm text-white border border-white/20 rounded-xl font-bold text-lg hover:bg-white/20 transition-all hover:-translate-y-1">
                Adjuster Dashboard
              </button>
            </div>
          </div>
        </div>

        {/* Stats Bar */}
        <div className="relative border-t border-white/10 bg-white/5 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((s, i) => (
              <div key={i} className="text-center">
                <div className="text-3xl font-black text-white mb-1">{s.value}</div>
                <div className="text-sm text-white/50">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-6 py-24">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-black text-slate-800 mb-4">How ClaimForge Works</h2>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto">From submission to settlement — fully automated, fully explainable.</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { step: '01', title: 'Claimant Submits', desc: 'Photos, voice notes, documents — all uploaded in one form.', icon: '📤', color: 'indigo' },
            { step: '02', title: 'AI Analyzes', desc: 'Vision AI + NLP + weather data processed through RocketRide pipeline.', icon: '🤖', color: 'purple' },
            { step: '03', title: 'Adjuster Reviews', desc: 'Priority queue with fraud alerts, explainability, and vendor suggestions.', icon: '👨‍💼', color: 'teal' },
            { step: '04', title: 'Settled & Notified', desc: 'Claim approved, claimant notified via SMS/email, vendor referred.', icon: '✅', color: 'emerald' },
          ].map((s, i) => (
            <div key={i} className="relative group">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 hover:shadow-xl hover:-translate-y-2 transition-all duration-300">
                <div className="text-4xl mb-4">{s.icon}</div>
                <div className="text-xs font-black text-indigo-500 uppercase tracking-widest mb-2">Step {s.step}</div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">{s.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{s.desc}</p>
              </div>
              {i < 3 && <div className="hidden md:block absolute top-1/2 -right-3 text-slate-300 text-2xl">→</div>}
            </div>
          ))}
        </div>
      </section>

      {/* Features Deep Dive */}
      <section className="bg-slate-50 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-24">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black text-slate-800 mb-4">Built for Insurance, Powered by AI</h2>
            <p className="text-lg text-slate-500 max-w-2xl mx-auto">Every feature designed to reduce fraud, speed up processing, and keep you compliant.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Feature List */}
            <div className="space-y-3">
              {features.map((f, i) => (
                <div key={i} onClick={() => setActiveFeature(i)}
                  className={`p-5 rounded-2xl cursor-pointer transition-all duration-300 ${activeFeature === i ? 'bg-white shadow-lg border border-indigo-200' : 'bg-transparent hover:bg-white/50 border border-transparent'}`}>
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{f.icon}</span>
                    <h3 className={`text-lg font-bold ${activeFeature === i ? 'text-indigo-700' : 'text-slate-700'}`}>{f.title}</h3>
                  </div>
                  {activeFeature === i && (
                    <p className="text-sm text-slate-500 mt-2 ml-11 leading-relaxed">{f.desc}</p>
                  )}
                </div>
              ))}
            </div>

            {/* Feature Detail Card */}
            <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-lg sticky top-8">
              <div className="text-5xl mb-4">{features[activeFeature].icon}</div>
              <h3 className="text-2xl font-black text-slate-800 mb-3">{features[activeFeature].title}</h3>
              <p className="text-slate-500 mb-6 leading-relaxed">{features[activeFeature].desc}</p>
              <ul className="space-y-3">
                {features[activeFeature].details.map((d, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm">
                    <span className="w-6 h-6 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-xs font-bold shrink-0">✓</span>
                    <span className="text-slate-700">{d}</span>
                  </li>
                ))}
              </ul>
              <button onClick={() => onNavigate('intake')} className="mt-8 w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white py-3 rounded-xl font-bold hover:from-indigo-600 hover:to-purple-700 transition-all shadow-md">
                Try It Now →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-br from-indigo-600 to-purple-700">
        <div className="max-w-4xl mx-auto px-6 py-20 text-center">
          <h2 className="text-4xl font-black text-white mb-4">Ready to process claims at AI speed?</h2>
          <p className="text-xl text-white/70 mb-10">Join the future of insurance claims processing.</p>
          <div className="flex flex-wrap justify-center gap-4">
            <button onClick={() => onNavigate('intake')} className="px-10 py-4 bg-white text-indigo-700 rounded-xl font-black text-lg hover:bg-indigo-50 transition-all shadow-lg hover:-translate-y-1">
              Submit Your First Claim
            </button>
            <button onClick={() => onNavigate('dashboard')} className="px-10 py-4 bg-white/10 text-white border border-white/30 rounded-xl font-bold text-lg hover:bg-white/20 transition-all hover:-translate-y-1">
              View Dashboard Demo
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white/50 text-sm">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="font-bold text-white text-lg">ClaimForge</div>
          <div>Built with RocketRide AI Pipeline • React • FastAPI • Tailwind CSS</div>
          <div>© 2026 ClaimForge. Hackathon Demo.</div>
        </div>
      </footer>
    </div>
  );
}
