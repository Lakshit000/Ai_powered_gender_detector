import React, { useCallback } from 'react';
import { Upload, X, ShieldCheck } from 'lucide-react';

const ImageUpload = ({ onImageSelect, selectedImage, onClear }) => {
    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            onImageSelect(file);
        }
    };

    const handleDrop = useCallback((e) => {
        e.preventDefault();
        const file = e.dataTransfer.files[0];
        if (file) {
            onImageSelect(file);
        }
    }, [onImageSelect]);

    return (
        <div className="w-full max-w-2xl mx-auto">
            {!selectedImage ? (
                <label
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={handleDrop}
                    className="relative flex flex-col items-center justify-center border border-white/5 rounded-[40px] p-20 cursor-pointer bg-white/[0.02] hover:bg-white/[0.05] hover:border-amber-500/30 transition-all duration-700 group overflow-hidden"
                >
                    {/* Pulsing Glow Background */}
                    <div className="absolute inset-0 bg-amber-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-1000 animate-pulse" />

                    <div className="relative z-10 flex flex-col items-center">
                        <div className="bg-amber-500/10 p-8 rounded-[32px] mb-8 group-hover:scale-110 transition-transform duration-700 group-hover:shadow-[0_0_40px_rgba(245,158,11,0.2)]">
                            <Upload className="w-14 h-14 text-amber-500" />
                        </div>
                        <p className="text-2xl font-black text-white tracking-tighter uppercase italic">Import Image</p>
                        <p className="text-slate-500 text-[10px] font-black mt-3 uppercase tracking-[0.4em]">Drop files or browse local</p>

                        <div className="mt-10 flex gap-4">
                            <span className="px-4 py-1.5 bg-white/5 rounded-full text-[10px] font-black text-slate-400 border border-white/5 uppercase italic">Standard</span>
                            <span className="px-4 py-1.5 bg-amber-500/10 rounded-full text-[10px] font-black text-amber-500 border border-amber-500/10 uppercase italic">Active</span>
                        </div>
                    </div>

                    <input
                        type="file"
                        className="hidden"
                        accept="image/*"
                        onChange={handleFileChange}
                    />
                </label>
            ) : (
                <div className="animate-fade-in">
                    <div className="relative rounded-[40px] overflow-hidden shadow-2xl border border-white/10 group bg-black">
                        <img
                            src={URL.createObjectURL(selectedImage)}
                            alt="Preview"
                            className="w-full h-[500px] object-cover opacity-80 group-hover:scale-105 group-hover:opacity-100 transition-all duration-[2000ms]"
                        />

                        {/* Overlay Gradient */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent pointer-events-none" />

                        <div className="absolute bottom-10 left-10 flex items-center gap-4">
                            <div className="p-3 bg-amber-500/20 rounded-xl border border-amber-500/30">
                                <ShieldCheck size={24} className="text-amber-500" />
                            </div>
                            <div>
                                <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] leading-none mb-2">Subject Status</p>
                                <p className="text-lg font-black text-white uppercase tracking-tight italic">Encrypted & Ready</p>
                            </div>
                        </div>

                        <button
                            onClick={onClear}
                            className="absolute top-8 right-8 p-5 bg-black/40 hover:bg-black/60 text-white rounded-2xl border border-white/10 transition-all backdrop-blur-xl hover:rotate-90"
                        >
                            <X size={24} />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ImageUpload;
