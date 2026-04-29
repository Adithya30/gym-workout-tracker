import React from 'react';
import { motion } from 'framer-motion';

const MacroTracker = React.memo(({
    protein = 0,
    carbs = 0,
    fats = 0,
    calories = 0,
    tdee = 2500,
    targets = { protein: 150, carbs: 200, fats: 60 }
}) => {
    const getPercentage = (current, target) => Math.min((current / target) * 100, 100);

    const macros = [
        { label: 'Protein', current: protein, target: targets.protein, color: 'bg-accent1' },
        { label: 'Carbs', current: carbs, target: targets.carbs, color: 'bg-accent2' },
        { label: 'Fats', current: fats, target: targets.fats, color: 'bg-yellow-500' },
    ];

    return (
        <div className="bg-card p-6 rounded-2xl border border-gray-800">
            <h3 className="text-xl font-black italic uppercase tracking-tighter text-white mb-6">
                Fuel Tank
            </h3>
            <div className="space-y-6">
                {/* Calories Logic */}
                <div>
                    <div className="flex justify-between text-xs uppercase font-bold text-gray-500 mb-2">
                        <span>Calories</span>
                        <span className="text-white">
                            {Number(calories).toFixed(2)} <span className="text-gray-600">/ {tdee} kcal</span>
                        </span>
                    </div>
                    <div className="h-4 bg-gray-800 rounded-full overflow-hidden border border-gray-700">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${getPercentage(calories, tdee)}%` }}
                            transition={{ duration: 1, ease: "easeOut" }}
                            className="h-full rounded-full bg-gradient-to-r from-orange-500 to-red-500"
                        />
                    </div>
                </div>

                {macros.map((macro) => (
                    <div key={macro.label}>
                        <div className="flex justify-between text-xs uppercase font-bold text-gray-500 mb-2">
                            <span>{macro.label}</span>
                            <span className="text-white">
                                {Number(macro.current).toFixed(2)}g <span className="text-gray-600">/ {macro.target}g</span>
                            </span>
                        </div>
                        <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${getPercentage(macro.current, macro.target)}%` }}
                                transition={{ duration: 1, ease: "easeOut" }}
                                className={`h-full rounded-full ${macro.color}`}
                            />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
});

export default MacroTracker;
