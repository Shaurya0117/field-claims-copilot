import { useState } from 'react';

export default function ClaimIntakeForm() {
  const [formData, setFormData] = useState({
    id: `CLM-${Math.floor(Math.random() * 10000)}`,
    policy_id: '',
    claimant: '',
    incident_type: 'auto',
    incident_date: '',
    location: '',
    status: 'processing'
  });
  
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    try {
      await fetch('http://localhost:8000/api/claims', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      setSubmitted(true);
    } catch(err) {
      console.error(err);
      alert('Error submitting claim. Is backend running?');
    }
  };

  const inputClasses = "w-full border-slate-200 bg-slate-50 border p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all shadow-sm outline-none";
  const labelClasses = "block text-sm font-bold text-slate-700 mb-2";

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto bg-white p-10 rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 animate-slide-up">
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-5 shadow-sm border border-emerald-200">
            <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
          </div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">Claim {formData.id} Submitted</h2>
          <p className="text-slate-500 mt-2 text-lg">Track the status of your claim in real-time below.</p>
        </div>

        <div className="relative pl-8 space-y-8 before:absolute before:inset-0 before:ml-10 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-1 before:bg-gradient-to-b before:from-emerald-400 before:via-slate-200 before:to-slate-100">
          <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
            <div className="flex items-center justify-center w-6 h-6 rounded-full border-4 border-white bg-emerald-500 shadow-md shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 relative z-10"></div>
            <div className="w-[calc(100%-3rem)] md:w-[calc(50%-2.5rem)] p-5 rounded-2xl border border-emerald-200 bg-emerald-50 shadow-sm relative">
              <div className="flex items-center justify-between space-x-2 mb-1.5">
                <div className="font-bold text-slate-800 text-lg">Submitted & AI Review</div>
                <time className="text-xs font-bold text-emerald-600 uppercase tracking-wider bg-emerald-100 px-2 py-1 rounded-md">Just now</time>
              </div>
              <div className="text-sm text-slate-600 leading-relaxed">We received your photos. Our AI copilot is currently analyzing the damage and fetching historical weather data.</div>
            </div>
          </div>
          
          <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group">
            <div className="flex items-center justify-center w-6 h-6 rounded-full border-4 border-white bg-slate-200 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 relative z-10"></div>
            <div className="w-[calc(100%-3rem)] md:w-[calc(50%-2.5rem)] p-5 rounded-2xl border border-slate-100 bg-white shadow-sm opacity-60">
              <div className="font-bold text-slate-800 text-lg mb-1.5">Adjuster Review</div>
              <div className="text-sm text-slate-500 leading-relaxed">A licensed adjuster will review the AI estimates to ensure maximum accuracy.</div>
            </div>
          </div>

          <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group">
            <div className="flex items-center justify-center w-6 h-6 rounded-full border-4 border-white bg-slate-200 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 relative z-10"></div>
            <div className="w-[calc(100%-3rem)] md:w-[calc(50%-2.5rem)] p-5 rounded-2xl border border-slate-100 bg-white shadow-sm opacity-60">
              <div className="font-bold text-slate-800 text-lg mb-1.5">Inspection (If needed)</div>
              <div className="text-sm text-slate-500 leading-relaxed">We will auto-schedule a field inspection if required.</div>
            </div>
          </div>

          <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group">
            <div className="flex items-center justify-center w-6 h-6 rounded-full border-4 border-white bg-slate-200 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 relative z-10"></div>
            <div className="w-[calc(100%-3rem)] md:w-[calc(50%-2.5rem)] p-5 rounded-2xl border border-slate-100 bg-white shadow-sm opacity-60">
              <div className="font-bold text-slate-800 text-lg mb-1.5">Settlement Approved</div>
              <div className="text-sm text-slate-500 leading-relaxed">Funds will be disbursed directly to your account.</div>
            </div>
          </div>
        </div>

        <button onClick={() => setSubmitted(false)} className="mt-10 w-full py-3 px-4 text-slate-500 font-bold hover:bg-slate-50 rounded-xl hover:text-slate-800 transition-colors">Submit Another Claim</button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="text-center mb-10 animate-fade-in">
        <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl mx-auto mb-4 flex items-center justify-center shadow-lg shadow-indigo-200">
          <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
        </div>
        <h2 className="text-3xl font-black text-slate-800 mb-2">New Claim Intake</h2>
        <p className="text-slate-500">Fast, AI-powered claim processing starts here.</p>
      </div>

      <div className="bg-white p-8 rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 animate-slide-up" style={{ animationDelay: '0.2s' }}>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className={labelClasses}>Claimant Name</label>
              <input type="text" className={inputClasses} required placeholder="John Doe"
                onChange={e => setFormData({...formData, claimant: e.target.value})} />
            </div>
            <div>
              <label className={labelClasses}>Policy ID</label>
              <input type="text" className={inputClasses} required placeholder="POL-123456"
                onChange={e => setFormData({...formData, policy_id: e.target.value})} />
            </div>
            <div>
              <label className={labelClasses}>Incident Type</label>
              <div className="relative">
                <select className={`${inputClasses} appearance-none`}
                  onChange={e => setFormData({...formData, incident_type: e.target.value})}>
                  <option value="auto">Auto (Collision)</option>
                  <option value="property">Property (Damage)</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                  <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                </div>
              </div>
            </div>
            <div>
              <label className={labelClasses}>Date of Loss</label>
              <input type="date" className={inputClasses} required
                onChange={e => setFormData({...formData, incident_date: e.target.value})} />
            </div>
          </div>
          
          <div>
            <label className={labelClasses}>Location (Zip/City)</label>
            <input type="text" className={inputClasses} required placeholder="e.g. 94105, San Francisco"
              onChange={e => setFormData({...formData, location: e.target.value})} />
          </div>

          <div className="p-6 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50 hover:bg-slate-100 transition-colors group cursor-pointer text-center">
            <label className="cursor-pointer block">
              <div className="w-12 h-12 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
              </div>
              <span className="block text-sm font-semibold text-indigo-600 mb-1">Click to upload photos/video evidence</span>
              <span className="block text-xs text-slate-500">Weather data will be pulled automatically based on location and date.</span>
              <input type="file" multiple className="hidden" />
            </label>
          </div>

          <button type="submit" className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white p-4 rounded-xl font-black tracking-wide hover:from-indigo-600 hover:to-purple-700 transition-all shadow-md shadow-indigo-200 hover:-translate-y-0.5 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2">
            Submit Claim to Copilot
          </button>
        </form>
      </div>
    </div>
  );
}
