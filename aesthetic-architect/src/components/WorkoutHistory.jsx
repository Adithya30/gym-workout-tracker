import React, { useEffect, useState } from 'react';
import { getWorkoutHistory } from '../services/firestoreService';
import { motion } from 'framer-motion';
import { Calendar, TrendingUp } from 'lucide-react';

const WorkoutHistory = ({ userId }) => {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchHistory = async () => {
            if (userId) {
                const data = await getWorkoutHistory(userId);
                setHistory(data);
            }
            setLoading(false);
        };
        fetchHistory();
    }, [userId]);

    if (loading) return <div className="text-gray-500 text-center p-4">Loading history...</div>;

    return (
        <div className="space-y-4">
            <h3 className="text-xl font-black italic uppercase tracking-tighter text-white mb-4 flex items-center gap-2">
                <Calendar className="text-accent1" size={24} />
                Recent Battles
            </h3>

            {history.length === 0 ? (
                <div className="text-gray-500 text-sm italic">No records found. Start your legacy today.</div>
            ) : (
                <div className="space-y-3">
                    {history.map((session) => (
                        <motion.div
                            key={session.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="bg-card p-4 rounded-xl border border-gray-800 flex justify-between items-center"
                        >
                            <div>
                                <p className="font-bold text-white uppercase tracking-wider text-sm">
                                    {session.exercise}
                                </p>
                                <p className="text-xs text-gray-500">
                                    {session.date?.seconds ? new Date(session.date.seconds * 1000).toLocaleDateString() : 'Just now'}
                                </p>
                            </div>
                            <div className="text-right">
                                <p className="font-black italic text-accent2 text-lg tabular-nums">
                                    {session.volume.toLocaleString()} <span className="text-xs font-normal text-gray-600">kg</span>
                                </p>
                                <div className="text-xs text-gray-500 font-mono">
                                    {session.weight}kg x {session.reps} x {session.sets}
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default WorkoutHistory;
