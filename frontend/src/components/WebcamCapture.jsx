import React, { useRef, useState, useCallback, useEffect } from 'react';
import { Camera, RefreshCw, Radio } from 'lucide-react';

const WebcamCapture = ({ onCapture }) => {
    const videoRef = useRef(null);
    const [stream, setStream] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (stream && videoRef.current) {
            videoRef.current.srcObject = stream;
        }
    }, [stream]);

    const startWebcam = async () => {
        setError(null);
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            setError("Webcam API not supported in this browser or context (HTTPS required).");
            return;
        }
        try {
            const mediaStream = await navigator.mediaDevices.getUserMedia({
                video: { width: { ideal: 1280 }, height: { ideal: 720 } }
            });
            setStream(mediaStream);
        } catch (err) {
            console.error("Error accessing webcam:", err);
            setError("Webcam access denied. Please check permissions.");
        }
    };

    const stopWebcam = () => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            setStream(null);
        }
    };

    const capture = useCallback(() => {
        if (!videoRef.current || videoRef.current.videoWidth === 0) return;
        const canvas = document.createElement('canvas');
        canvas.width = videoRef.current.videoWidth;
        canvas.height = videoRef.current.videoHeight;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(videoRef.current, 0, 0);

        canvas.toBlob((blob) => {
            const file = new File([blob], "webcam_cap.jpg", { type: "image/jpeg" });
            onCapture(file);
            stopWebcam();
        }, 'image/jpeg');
    }, [onCapture, stream]);

    return (
        <div className="flex flex-col items-center gap-12 w-full">
            {!stream ? (
                <div className="w-full flex flex-col items-center">
                    <div className="w-72 h-72 glass rounded-[50px] flex items-center justify-center mb-10 border border-white/10 group cursor-pointer hover:border-amber-500/30 transition-all duration-700 shadow-2xl" onClick={startWebcam}>
                        <div className="bg-amber-500/10 p-8 rounded-full group-hover:scale-110 transition-transform duration-700 shadow-[0_0_50px_rgba(245,158,11,0.1)]">
                            <Camera size={56} className="text-amber-500" />
                        </div>
                    </div>
                    <button
                        onClick={startWebcam}
                        className="px-12 py-5 bg-white/5 border border-white/10 text-white rounded-2xl font-black uppercase tracking-[0.3em] text-xs hover:bg-white/10 transition-all flex items-center gap-4 group"
                    >
                        <Radio size={18} className="text-amber-500 animate-pulse" />
                        Initialize Live Feed
                        <div className="w-1 h-1 rounded-full bg-amber-500 group-hover:scale-[10] transition-transform duration-700 opacity-0 group-hover:opacity-10" />
                    </button>
                </div>
            ) : (
                <div className="w-full space-y-10 animate-fade-in">
                    <div className="relative rounded-[40px] overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.5)] border border-white/5 bg-black">
                        <video
                            ref={videoRef}
                            autoPlay
                            playsInline
                            muted
                            className="w-full h-auto aspect-video object-cover opacity-90"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent pointer-events-none" />
                    </div>

                    <div className="flex justify-center gap-6">
                        <button
                            onClick={capture}
                            className="px-12 py-6 bg-amber-500 text-black rounded-2xl font-black uppercase tracking-widest text-xs hover:scale-105 transition-transform shadow-[0_0_40px_rgba(245,158,11,0.3)] flex items-center gap-4"
                        >
                            <Camera size={20} />
                            Capture Face
                        </button>
                        <button
                            onClick={stopWebcam}
                            className="px-10 py-6 bg-white/5 border border-white/10 text-slate-500 rounded-2xl hover:text-white hover:bg-white/10 transition-all font-black uppercase tracking-widest text-[10px]"
                        >
                            <RefreshCw size={18} className="inline mr-2" />
                            Stop
                        </button>
                    </div>
                </div>
            )}

            <style>{`
                @keyframes scan {
                    0% { top: 0; }
                    100% { top: 100%; }
                }
            `}</style>

            {error && (
                <div className="mt-4 p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs font-bold uppercase tracking-tighter backdrop-blur-sm">
                    ⚠️ {error}
                </div>
            )}
        </div>
    );
};

export default WebcamCapture;
