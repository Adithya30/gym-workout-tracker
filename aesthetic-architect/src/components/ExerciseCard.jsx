import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { calculateVolume, calculateCalories, checkProgressiveOverload } from '../utils/volumeCalculators';
import { muscleMap } from '../utils/muscleMap';
import { Dumbbell, TrendingUp, Zap, Flame, Play, Square, RotateCcw, Timer } from 'lucide-react';

const ExerciseCard = React.memo(({ exerciseName, previousVolume = 0, burnRate = 0.03, onSave }) => {
    const [weight, setWeight] = useState('');
    const [reps, setReps] = useState('');
    const [sets, setSets] = useState('');
    const [currentVolume, setCurrentVolume] = useState(0);
    const [calories, setCalories] = useState(0);
    const [isRecord, setIsRecord] = useState(false);

    // Timer State
    const [duration, setDuration] = useState(0);
    const [isTimerActive, setIsTimerActive] = useState(false);

    useEffect(() => {
        let interval = null;
        if (isTimerActive) {
            interval = setInterval(() => {
                setDuration(seconds => seconds + 1);
            }, 1000);
        } else if (!isTimerActive && duration !== 0) {
            clearInterval(interval);
        }
        return () => clearInterval(interval);
    }, [isTimerActive, duration]);

    // Update measurements
    useEffect(() => {
        const vol = calculateVolume(weight, reps, sets);
        setCurrentVolume(vol);
        // Use the new formula: Volume Burn + Duration Burn
        const cals = calculateCalories(vol, duration);
        setCalories(cals);

        setIsRecord(checkProgressiveOverload(vol, previousVolume));
    }, [weight, reps, sets, duration, previousVolume]);

    const handleSave = useCallback(() => {
        if (onSave) {
            onSave({
                exerciseName,
                weight,
                reps,
                sets,
                currentVolume,
                calories,
                duration
            });
            // Stop timer if running
            setIsTimerActive(false);
        }
    }, [onSave, exerciseName, weight, reps, sets, currentVolume, calories, duration]);

    const formatTime = (time) => {
        const mins = Math.floor(time / 60);
        const secs = time % 60;
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    const muscleInfo = muscleMap[exerciseName] || { target: "General", synergists: [] };

    return (
        <motion.div
            layout
            transition={{ duration: 0.3 }}
            className={`relative p-6 rounded-2xl bg-card border transition-all duration-500 ${isRecord
                ? 'border-accent2 shadow-[0_0_30px_rgba(16,185,129,0.3)]'
                : 'border-gray-800 hover:border-gray-700'
                }`}
        >
            <div className="flex justify-between items-start mb-4">
                <div>
                    <h3 className="text-2xl font-black italic uppercase tracking-tighter text-white">
                        {exerciseName}
                    </h3>
                    <div className="flex gap-2 mt-1 text-xs font-bold uppercase tracking-widest text-gray-500">
                        <span className="text-accent1">{muscleInfo.target}</span>
                        {muscleInfo.synergists.length > 0 && (
                            <span>• {muscleInfo.synergists.join(', ')}</span>
                        )}
                    </div>
                </div>
                {isRecord && (
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="p-2 bg-accent2/20 text-accent2 rounded-full"
                    >
                        <Zap size={20} fill="currentColor" />
                    </motion.div>
                )}
            </div>

            <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="space-y-1">
                    <label className="text-xs text-gray-500 uppercase font-bold">Weight</label>
                    <input
                        type="number"
                        value={weight}
                        onChange={(e) => setWeight(e.target.value)}
                        className="w-full bg-background border border-gray-700 rounded-lg p-3 text-white focus:outline-none focus:border-accent1 transition-colors text-center font-bold"
                        placeholder="kg"
                    />
                </div>
                <div className="space-y-1">
                    <label className="text-xs text-gray-500 uppercase font-bold">Reps</label>
                    <input
                        type="number"
                        value={reps}
                        onChange={(e) => setReps(e.target.value)}
                        className="w-full bg-background border border-gray-700 rounded-lg p-3 text-white focus:outline-none focus:border-accent1 transition-colors text-center font-bold"
                        placeholder="0"
                    />
                </div>
                <div className="space-y-1">
                    <label className="text-xs text-gray-500 uppercase font-bold">Sets</label>
                    <input
                        type="number"
                        value={sets}
                        onChange={(e) => setSets(e.target.value)}
                        className="w-full bg-background border border-gray-700 rounded-lg p-3 text-white focus:outline-none focus:border-accent1 transition-colors text-center font-bold"
                        placeholder="0"
                    />
                </div>
            </div>

            {/* Timer Section */}
            <div className="flex items-center justify-between mb-4 bg-gray-900/50 p-3 rounded-xl border border-gray-800">
                <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${isTimerActive ? 'bg-red-500 animate-pulse' : 'bg-gray-600'}`} />
                    <span className="font-mono text-lg font-bold text-white tracking-widest">
                        {formatTime(duration)}
                    </span>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => setIsTimerActive(!isTimerActive)}
                        className={`p-2 rounded-lg transition-colors ${isTimerActive ? 'bg-red-500/20 text-red-500 hover:bg-red-500/40' : 'bg-accent1/20 text-accent1 hover:bg-accent1/40'}`}
                    >
                        {isTimerActive ? <Square size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
                    </button>
                    <button
                        onClick={() => { setIsTimerActive(false); setDuration(0); }}
                        className="p-2 rounded-lg bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white transition-colors"
                    >
                        <RotateCcw size={16} />
                    </button>
                </div>
            </div>

            <div className="flex justify-between items-center bg-background/50 p-4 rounded-xl">
                <div className="flex flex-col">
                    <span className="text-xs text-gray-500 uppercase font-bold">Volume</span>
                    <span className={`text-xl font-black italic tabular-nums ${isRecord ? 'text-accent2' : 'text-white'}`}>
                        {currentVolume.toLocaleString()} <span className="text-sm font-normal not-italic text-gray-600">kg</span>
                    </span>
                </div>
                <div className="flex flex-col items-end">
                    <span className="text-xs text-gray-500 uppercase font-bold">Px Best</span>
                    <span className="text-sm text-gray-400 font-medium tabular-nums">
                        {previousVolume.toLocaleString()} kg
                    </span>
                </div>
            </div>

            {/* Calories Estimate */}
            <div className="flex items-center justify-end gap-1 mt-2 mb-4 text-xs font-bold text-orange-500 uppercase tracking-wider">
                <Flame size={14} fill="currentColor" />
                <span>~{calories} kcal</span>
            </div>

            {onSave && (
                <button
                    onClick={handleSave}
                    className="w-full mt-4 py-3 bg-gray-800 hover:bg-white hover:text-black text-white font-bold uppercase tracking-wider rounded-lg transition-colors border border-gray-700"
                >
                    Log Set
                </button>
            )}
        </motion.div>
    );
});

export default ExerciseCard;
