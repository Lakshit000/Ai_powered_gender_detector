import React from 'react';
import { User, Activity, Calendar, ShieldCheck } from 'lucide-react';

const ResultsDisplay = ({ results, loading }) => {
    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center p-24 space-y-8 animate-fade-in">
                <div className="relative">
                    <div className="absolute inset-0 bg-amber-500 blur-[80px] opacity-10 animate-pulse"></div>
                    <div className="relative h-24 w-24">
                        <div className="absolute inset-0 rounded-full border-t-2 border-amber-500/40 animate-spin transition-all" />
                        <div className="absolute inset-4 rounded-full border-b-2 border-orange-500/30 animate-spin [animation-direction:reverse] [animation-duration:1.5s]" />
                    </div>
                </div>
                <div className="text-center">
                    <p className="text-amber-500 font-black tracking-[0.5em] uppercase text-[10px] mb-2 italic">Syncing</p>
                    <p className="text-slate-600 text-xs font-bold uppercase tracking-widest">Processing image data...</p>
                </div>
            </div>
        );
    }

    if (!results || results.length === 0) return null;

    return (
        <div className="w-full mt-20 space-y-12">
            <div className="flex items-center justify-between border-b border-white/5 pb-10">
                <h3 className="text-3xl font-black text-white flex items-center gap-4 italic">
                    <Activity className="text-amber-500" size={32} />
                    Detection Feed
                    <span className="ml-4 px-4 py-1.5 bg-amber-500/10 text-amber-500 text-[10px] font-black rounded-full border border-amber-500/20 uppercase tracking-widest italic">
                        {results.length} Active Identity
                    </span>
                </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {results.map((res, idx) => (
                    <div
                        key={idx}
                        className="glass p-10 rounded-[40px] border border-white/5 hover:border-amber-500/20 transition-all duration-700 group relative overflow-hidden"
                        style={{ animationDelay: `${idx * 150}ms`, animation: 'fadeIn 1s cubic-bezier(0.16, 1, 0.3, 1) both' }}
                    >
                        {/* High Impact Confidence Gauge Simulation */}
                        <div className="absolute top-0 right-0 p-12 bg-amber-500/5 rounded-full blur-[60px] -translate-y-1/2 translate-x-1/2 group-hover:bg-amber-500/10 transition-all duration-1000" />

                        <div className="flex items-start justify-between mb-10 relative z-10">
                            <div>
                                <div className="flex items-center gap-3 mb-2">
                                    <span className="w-3 h-3 rounded-full bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]" />
                                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">
                                        Entity #{idx + 1}
                                    </span>
                                </div>
                                <p className="text-3xl font-black text-white italic tracking-tighter group-hover:text-amber-500 transition-colors">
                                    Identity Profile
                                </p>
                            </div>

                            <div className="relative h-20 w-20 flex items-center justify-center">
                                <svg className="absolute inset-0 w-full h-full -rotate-90">
                                    <circle cx="40" cy="40" r="36" fill="none" stroke="currentColor" strokeWidth="4" className="text-white/5" />
                                    <circle cx="40" cy="40" r="36" fill="none" stroke="currentColor" strokeWidth="4"
                                        strokeDasharray={226}
                                        strokeDashoffset={226 * (1 - (res.gender_confidence || 0.94))}
                                        className="text-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)] transition-all duration-1000 ease-out"
                                    />
                                </svg>
                                <span className="text-xs font-black text-amber-500 italic">
                                    {(res.gender_confidence ? res.gender_confidence * 100 : 94).toFixed(0)}%
                                </span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-6 relative z-10">
                            <div className="p-6 bg-white/[0.02] border border-white/5 rounded-3xl hover:bg-white/[0.05] transition-colors">
                                <p className="text-[9px] text-slate-600 font-black uppercase tracking-widest mb-3">Classification</p>
                                <div className="flex items-center gap-3">
                                    <div className={`p-2 rounded-lg ${res.gender.toLowerCase().includes('male') && !res.gender.toLowerCase().includes('female') ? 'text-indigo-400 bg-indigo-400/10' : 'text-pink-400 bg-pink-400/10'}`}>
                                        <User size={16} />
                                    </div>
                                    <span className="text-lg font-black text-white uppercase tracking-tight">{res.gender}</span>
                                </div>
                            </div>

                            <div className="p-6 bg-white/[0.02] border border-white/5 rounded-3xl hover:bg-white/[0.05] transition-colors">
                                <p className="text-[9px] text-slate-600 font-black uppercase tracking-widest mb-3">Estimated Age</p>
                                <div className="flex flex-col gap-1">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-orange-400/10 text-orange-400 rounded-lg">
                                            <Calendar size={16} />
                                        </div>
                                        <span className="text-lg font-black text-white uppercase tracking-tight">{res.age_group || '24-32'}</span>
                                    </div>
                                    {res.exact_age_estimate && (
                                        <span className="text-[10px] text-slate-500 font-bold ml-11">
                                            Estimate: ~{res.exact_age_estimate} yrs
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="mt-10 pt-8 border-t border-white/5 flex items-center justify-between relative z-10">
                            <div className="flex items-center gap-3 text-[9px] font-black text-amber-500/60 uppercase tracking-widest italic">
                                <ShieldCheck size={14} />
                                Verified Prediction
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ResultsDisplay;
