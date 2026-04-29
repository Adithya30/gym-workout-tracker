import React, { useState } from 'react';
import { getRecommendationsAI } from '../services/ollamaService';
import { Sparkles, Loader, Plus, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

const AIRecommender = ({ dailyMacros, tdee, targets, onAddFood }) => {
    const [loading, setLoading] = useState(false);
    const [recommendations, setRecommendations] = useState([]);

    // Calculate remaining macros
    const remaining = {
        protein: Math.max(0, targets.protein - dailyMacros.protein),
        carbs: Math.max(0, targets.carbs - dailyMacros.carbs),
        fats: Math.max(0, targets.fats - dailyMacros.fats)
    };

    const handleGetRecommendations = async () => {
        setLoading(true);
        setRecommendations([]);

        // Only ask if there is a significant gap
        if (remaining.protein < 5 && remaining.carbs < 10 && remaining.fats < 5) {
            alert("You've basically hit your macros! Great job.");
            setLoading(false);
            return;
        }

        const recs = await getRecommendationsAI(remaining);
        setRecommendations(recs);
        setLoading(false);
    };

    return (
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 p-6 rounded-2xl border border-accent1/30 shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
                <Zap size={100} />
            </div>

            <h3 className="text-xl font-black italic uppercase tracking-tighter text-white mb-4 flex items-center gap-2 relative z-10">
                <Sparkles className="text-yellow-400" size={24} />
                AI Fuel Architect
            </h3>

            <p className="text-gray-400 text-sm mb-6 relative z-10">
                Struggling to hit your numbers? Let the AI analyze your remaining macros ({Number(remaining.protein).toFixed(2)}g P, {Number(remaining.carbs).toFixed(2)}g C, {Number(remaining.fats).toFixed(2)}g F) and suggest the perfect meal.
            </p>

            {recommendations.length === 0 ? (
                <button
                    onClick={handleGetRecommendations}
                    disabled={loading}
                    className="w-full py-4 bg-accent1 hover:bg-blue-600 text-white rounded-xl font-bold uppercase tracking-wider flex items-center justify-center gap-3 transition-all shadow-[0_0_20px_rgba(59,130,246,0.4)] relative z-10"
                >
                    {loading ? (
                        <>
                            <Loader className="animate-spin" size={20} />
                            Architecting Solution...
                        </>
                    ) : (
                        <>
                            <Zap size={20} fill="currentColor" />
                            Generate Fuel Plan
                        </>
                    )}
                </button>
            ) : (
                <div className="space-y-4 relative z-10">
                    <div className="grid grid-cols-1 gap-3">
                        {recommendations.map((rec, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                                className="bg-gray-800/80 p-4 rounded-xl border border-gray-700 flex justify-between items-center group hover:border-accent2 transition-colors"
                            >
                                <div>
                                    <h4 className="font-bold text-white uppercase">{rec.name}</h4>
                                    <div className="text-xs text-gray-400 flex gap-3 mt-1 font-mono">
                                        <span>{rec.quantity}{rec.unit}</span>
                                        <span className="text-accent1">P: {Number(rec.protein).toFixed(2)}g</span>
                                        <span className="text-accent2">C: {Number(rec.carbs).toFixed(2)}g</span>
                                        <span className="text-yellow-500">F: {Number(rec.fats).toFixed(2)}g</span>
                                    </div>
                                </div>
                                <button
                                    onClick={() => onAddFood(rec)}
                                    className="p-2 bg-gray-700 rounded-full hover:bg-accent2 text-white transition-colors"
                                >
                                    <Plus size={18} />
                                </button>
                            </motion.div>
                        ))}
                    </div>

                    <button
                        onClick={() => setRecommendations([])}
                        className="w-full py-2 text-xs text-gray-500 hover:text-white uppercase font-bold tracking-widest mt-2"
                    >
                        Reset Suggestions
                    </button>
                </div>
            )}
        </div>
    );
};

export default AIRecommender;
