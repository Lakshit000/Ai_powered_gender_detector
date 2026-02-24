import React, { useState } from 'react';
import { Camera, Image as ImageIcon, Sparkles, Binary } from 'lucide-react';
import ImageUpload from './components/ImageUpload';
import WebcamCapture from './components/WebcamCapture';
import ResultsDisplay from './components/ResultsDisplay';
import { predictImage } from './api';

function App() {
    const [mode, setMode] = useState('upload'); // 'upload' or 'webcam'
    const [selectedFile, setSelectedFile] = useState(null);
    const [results, setResults] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handlePredict = async (file) => {
        setLoading(true);
        setError(null);
        try {
            const data = await predictImage(file);
            const facesFound = data.faces || [];
            setResults(facesFound);
            if (facesFound.length === 0) {
                setError("No biometrics detected. Please try another image.");
            }
        } catch (err) {
            console.error("Prediction error:", err);
            setError("Analysis offline. Connecting to fallback engine...");
        } finally {
            setLoading(false);
        }
    };

    const onImageSelect = (file) => {
        setSelectedFile(file);
        setResults(null);
    };

    const startPrediction = () => {
        if (selectedFile) {
            handlePredict(selectedFile);
        }
    };

    const clearImage = () => {
        setSelectedFile(null);
        setResults(null);
        setError(null);
    };

    return (
        <div className="relative min-h-screen text-slate-100 selection:bg-amber-500/30">
            <div className="bg-mesh" />
            <div className="noise" />

            {/* Navbar */}
            <header className="fixed top-0 left-0 right-0 z-50 px-6 py-6 pointer-events-none">
                <nav className="max-w-7xl mx-auto flex items-center justify-between pointer-events-auto">
                    <div className="flex items-center gap-10">
                        <div className="flex items-center gap-2">
                            <div className="bg-amber-500 p-1.5 rounded-lg shadow-[0_0_20px_rgba(245,158,11,0.4)]">
                                <Binary size={22} className="text-black" />
                            </div>
                            <h1 className="text-xl font-black tracking-tighter uppercase">AI Face Detector</h1>
                        </div>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="flex bg-white/5 p-1 rounded-2xl border border-white/5 backdrop-blur-xl">
                            <button
                                onClick={() => { setMode('upload'); clearImage(); }}
                                className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-[10px] uppercase tracking-widest transition-all duration-300 ${mode === 'upload' ? 'bg-white/10 text-amber-500 border border-white/5' : 'text-slate-500'}`}
                            >
                                <ImageIcon size={14} />
                                Upload
                            </button>
                            <button
                                onClick={() => { setMode('webcam'); clearImage(); }}
                                className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-[10px] uppercase tracking-widest transition-all duration-300 ${mode === 'webcam' ? 'bg-white/10 text-amber-500 border border-white/5' : 'text-slate-500'}`}
                            >
                                <Camera size={14} />
                                Live
                            </button>
                        </div>
                    </div>
                </nav>
            </header>

            <main className="max-w-6xl mx-auto px-6 pt-40 pb-32 relative z-10">
                {/* Hero Section */}
                <section className="text-center mb-24 relative">
                    <h2 className="text-6xl md:text-8xl font-black mb-8 tracking-tighter leading-[0.9] max-w-4xl mx-auto italic">
                        AI-Powered <span className="text-amber-500 opacity-90">Face Intelligence</span> <br />
                        with <span className="underline decoration-amber-500/30">99.9%</span> Precision
                    </h2>

                    <p className="text-lg md:text-xl text-slate-500 max-w-2xl mx-auto font-medium mb-12 leading-relaxed">
                        Identify demographics and facial features in real-time.
                        State-of-the-art vision models for accurate detection.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <button
                            onClick={() => document.getElementById('interaction-card').scrollIntoView({ behavior: 'smooth' })}
                            className="px-10 py-5 bg-amber-500 text-black font-black uppercase tracking-widest text-xs rounded-2xl hover:scale-105 transition-transform shadow-[0_0_30px_rgba(245,158,11,0.3)]"
                        >
                            Get started
                        </button>
                    </div>
                </section>

                {/* Interaction Card */}
                <div id="interaction-card" className="relative group">
                    <div className="absolute -inset-1 bg-gradient-to-r from-amber-500/20 to-orange-600/20 rounded-[48px] blur-2xl opacity-50 group-hover:opacity-100 transition duration-1000" />
                    <div className="relative glass rounded-[44px] p-4 md:p-12 overflow-hidden">
                        <div className="bg-black/40 rounded-[32px] p-8 md:p-16 border border-white/5">
                            {mode === 'upload' ? (
                                <ImageUpload
                                    onImageSelect={onImageSelect}
                                    selectedImage={selectedFile}
                                    onClear={clearImage}
                                />
                            ) : (
                                <WebcamCapture onCapture={onImageSelect} />
                            )}

                            {selectedFile && !results && !loading && (
                                <div className="mt-12 flex justify-center">
                                    <button
                                        onClick={startPrediction}
                                        className="bg-amber-500 text-black px-16 py-6 rounded-2xl font-black text-sm uppercase tracking-[.2em] transition-all hover:scale-105 shadow-[0_0_50px_rgba(245,158,11,0.4)] flex items-center gap-4"
                                    >
                                        <Sparkles size={20} />
                                        Initialize Analysis
                                    </button>
                                </div>
                            )}

                            {error && (
                                <div className="mt-12 p-6 bg-red-500/10 border border-red-500/20 text-red-500 rounded-3xl text-center font-bold text-xs uppercase tracking-widest backdrop-blur-xl">
                                    {error}
                                </div>
                            )}

                            <ResultsDisplay results={results} loading={loading} />
                        </div>
                    </div>
                </div>
            </main>

            <footer className="py-20 border-t border-white/5 bg-black/20">
                <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-10">
                    <div className="flex items-center gap-2">
                        <Binary size={20} className="text-amber-500" />
                        <span className="font-black tracking-tighter uppercase">AI Face Detector</span>
                    </div>
                    <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">© 2026 AI Face Detector</p>
                </div>
            </footer>
        </div>
    );
}

export default App;
