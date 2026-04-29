import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Timer, X, Play, Pause, RotateCcw } from 'lucide-react';

const RestTimer = React.memo(({ defaultDuration = 90 }) => {
    const [isActive, setIsActive] = useState(false);
    const [seconds, setSeconds] = useState(defaultDuration);
    const [duration, setDuration] = useState(defaultDuration);
    const [isMinimized, setIsMinimized] = useState(true);

    // Audio for timer completion
    const audioRef = useRef(new Audio('/sounds/bell.mp3')); // Local sound file

    useEffect(() => {
        let interval = null;
        if (isActive && seconds > 0) {
            interval = setInterval(() => {
                setSeconds(seconds => seconds - 1);
            }, 1000);
        } else if (seconds === 0 && isActive) {
            setIsActive(false);
            audioRef.current.play().catch(e => console.log("Audio play failed", e));
            // Pulse animation trigger could go here
        }
        return () => clearInterval(interval);
    }, [isActive, seconds]);

    const toggleTimer = () => setIsActive(!isActive);
    const resetTimer = () => {
        setIsActive(false);
        setSeconds(duration);
    };

    const formatTime = (time) => {
        const mins = Math.floor(time / 60);
        const secs = time % 60;
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    return (
        <div className="fixed bottom-4 right-4 z-50">
            <AnimatePresence mode='wait'>
                {isMinimized ? (
                    <motion.button
                        key="minimized"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        onClick={() => setIsMinimized(false)}
                        className="w-14 h-14 bg-accent1 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(59,130,246,0.5)] text-white hover:scale-110 transition-transform"
                    >
                        {isActive ? (
                            <span className="font-bold text-xs font-mono">{formatTime(seconds)}</span>
                        ) : (
                            <Timer size={24} />
                        )}
                    </motion.button>
                ) : (
                    <motion.div
                        key="expanded"
                        initial={{ opacity: 0, y: 20, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.9 }}
                        className="bg-card border border-gray-800 rounded-2xl p-4 shadow-2xl w-72"
                    >
                        <div className="flex justify-between items-center mb-4">
                            <h4 className="text-white font-black italic uppercase">Rest Protocol</h4>
                            <button onClick={() => setIsMinimized(true)} className="text-gray-500 hover:text-white">
                                <X size={18} />
                            </button>
                        </div>

                        <div className="text-center mb-4">
                            <div className="text-5xl font-black tabular-nums italic text-white tracking-tighter">
                                {formatTime(seconds)}
                            </div>
                        </div>

                        <div className="flex gap-2 justify-center mb-4">
                            {[60, 90, 120, 180].map(t => (
                                <button
                                    key={t}
                                    onClick={() => {
                                        setDuration(t);
                                        setSeconds(t);
                                        setIsActive(false);
                                    }}
                                    className={`px-2 py-1 text-xs font-bold rounded ${duration === t ? 'bg-accent1 text-white' : 'bg-gray-800 text-gray-400'}`}
                                >
                                    {t}s
                                </button>
                            ))}
                        </div>

                        <div className="flex gap-2">
                            <button
                                onClick={toggleTimer}
                                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-bold uppercase tracking-wider ${isActive ? 'bg-yellow-600 text-white' : 'bg-accent2 text-white'}`}
                            >
                                {isActive ? <Pause size={18} /> : <Play size={18} />}
                                {isActive ? 'Pause' : 'Start'}
                            </button>
                            <button
                                onClick={resetTimer}
                                className="p-3 bg-gray-800 text-gray-400 rounded-lg hover:text-white"
                            >
                                <RotateCcw size={18} />
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
});

export default RestTimer;
