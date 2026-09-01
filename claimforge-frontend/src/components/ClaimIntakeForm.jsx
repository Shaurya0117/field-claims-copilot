import { useState } from 'react';
import TiltWrapper from './TiltWrapper';

export default function ClaimIntakeForm() {
  const [formData, setFormData] = useState({
    claimant: '', policy_id: '', incident_type: 'auto', location: '', incident_date: ''
  });
  const [status, setStatus] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('Submitting to ClaimForge AI...');
    try {
      const res = await fetch('http://localhost:8000/api/claims', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: `CLM-${Math.floor(Math.random() * 10000)}`,
          ...formData,
          status: 'processing'
        })
      });
      if (res.ok) setStatus('Claim submitted successfully! AI is assessing damage.');
      else setStatus('Error submitting claim.');
    } catch (err) {
      setStatus('Failed to connect to backend.');
    }
  };

  // Deep sunken shadows for inputs to make them feel physically embedded in the card
  const inputClasses = "mt-1 p-3 w-full border border-slate-300 rounded-xl bg-slate-100 shadow-sunken focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 text-slate-700 outline-none";
  const labelClasses = "block text-sm font-bold text-slate-600 mb-1 tracking-wide uppercase text-xs";

  return (
    <div className="max-w-3xl mx-auto py-12">
      <div className="mb-10 text-center animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <h2 className="text-4xl font-black text-slate-800 mb-2 drop-shadow-sm">New Claim Intake</h2>
        <p className="text-slate-500 font-medium">Fast, AI-powered claim processing starts here.</p>
      </div>

      <TiltWrapper className="animate-slide-up mx-4 md:mx-0" style={{ animationDelay: '0.2s' }}>
        <div className="bg-white p-8 md:p-10 rounded-3xl shadow-tactile border-t border-l border-white group-hover:shadow-tactile-hover transition-shadow duration-300 relative z-10">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="translate-z-10 transition-transform">
                <label className={labelClasses}>Claimant Name</label>
                <input type="text" className={inputClasses} required placeholder="John Doe"
                  onChange={e => setFormData({...formData, claimant: e.target.value})} />
              </div>
              <div className="translate-z-10 transition-transform">
                <label className={labelClasses}>Policy ID</label>
                <input type="text" className={inputClasses} required placeholder="POL-123456"
                  onChange={e => setFormData({...formData, policy_id: e.target.value})} />
              </div>
              <div className="translate-z-10 transition-transform">
                <label className={labelClasses}>Incident Type</label>
                <div className="relative">
                  <select className={`${inputClasses} appearance-none font-medium`}
                    onChange={e => setFormData({...formData, incident_type: e.target.value})}>
                    <option value="auto">Auto (Collision)</option>
                    <option value="property">Property (Damage)</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                    <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                  </div>
                </div>
              </div>
              <div className="translate-z-10 transition-transform">
                <label className={labelClasses}>Date of Loss</label>
                <input type="date" className={inputClasses} required
                  onChange={e => setFormData({...formData, incident_date: e.target.value})} />
              </div>
            </div>
            
            <div className="translate-z-10 transition-transform pt-2">
              <label className={labelClasses}>Location (Zip/City)</label>
              <input type="text" className={inputClasses} required placeholder="e.g. 94105, San Francisco"
                onChange={e => setFormData({...formData, location: e.target.value})} />
            </div>

            <div className="translate-z-10 transition-transform pt-4">
              <div className="p-8 border-2 border-dashed border-slate-300 rounded-2xl bg-slate-50 shadow-sunken hover:bg-slate-100 transition-colors group cursor-pointer text-center relative overflow-hidden">
                <label className="cursor-pointer flex flex-col items-center justify-center w-full h-full">
                  <div className="w-14 h-14 rounded-full bg-white shadow-md text-indigo-600 flex items-center justify-center mb-3 group-hover:-translate-y-2 group-hover:shadow-lg transition-all duration-300">
                    <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                    </svg>
                  </div>
                  <span className="block text-base font-bold text-slate-700 mb-1">Upload Photo / Video Evidence</span>
                  <span className="block text-xs font-medium text-slate-500">Drag & drop or click to browse</span>
                  <input type="file" multiple className="hidden" />
                </label>
              </div>
            </div>

            <div className="pt-6 translate-z-20 transition-transform">
              <button type="submit" className="w-full bg-indigo-600 text-white font-black text-xl py-4 rounded-2xl shadow-btn transition-all duration-150 hover:bg-indigo-500 active:bg-indigo-700 active:shadow-btn active:translate-y-1">
                SUBMIT CLAIM
              </button>
            </div>
            
            {status && (
              <div className="mt-8 p-4 rounded-xl bg-slate-800 text-white text-center animate-fade-in shadow-tactile translate-z-20">
                <p className="font-bold flex items-center justify-center gap-3">
                  <svg className="w-5 h-5 animate-spin text-indigo-400" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  {status}
                </p>
              </div>
            )}
          </form>
        </div>
      </TiltWrapper>
    </div>
  );
}
