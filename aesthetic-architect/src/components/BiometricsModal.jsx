import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { calculateBMR, calculateTDEE } from '../utils/calorieCalculator';
import { Ruler, Weight, User, Activity, Save } from 'lucide-react';

const BiometricsModal = ({ onSave, initialData = {} }) => {
    const [formData, setFormData] = useState({
        age: initialData.age || '',
        gender: initialData.gender || 'male',
        weight: initialData.weight || '',
        height: initialData.height || '',
        activity: initialData.activity || 'moderate'
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const { age, gender, weight, height, activity } = formData;

        if (age && weight && height) {
            const bmr = calculateBMR(weight, height, age, gender);
            const tdee = calculateTDEE(bmr, activity);

            onSave({
                ...formData,
                bmr,
                tdee
            });
        }
    };

    return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-card w-full max-w-md p-6 rounded-2xl border border-accent1 shadow-[0_0_30px_rgba(59,130,246,0.2)]"
            >
                <h2 className="text-2xl font-black italic uppercase tracking-tighter text-white mb-2">
                    Architect Your Body
                </h2>
                <p className="text-gray-400 text-sm mb-6">
                    Enter your metrics to calculate your personalized fuel requirements.
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs uppercase font-bold text-gray-500 mb-1">Age</label>
                            <div className="relative">
                                <User className="absolute left-3 top-3 text-gray-500" size={16} />
                                <input
                                    type="number"
                                    name="age"
                                    value={formData.age}
                                    onChange={handleChange}
                                    className="w-full bg-gray-900 text-white rounded-lg pl-10 p-3 border border-gray-800 focus:border-accent1 focus:outline-none"
                                    placeholder="Yrs"
                                    required
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs uppercase font-bold text-gray-500 mb-1">Gender</label>
                            <select
                                name="gender"
                                value={formData.gender}
                                onChange={handleChange}
                                className="w-full bg-gray-900 text-white rounded-lg p-3 border border-gray-800 focus:border-accent1 focus:outline-none appearance-none"
                            >
                                <option value="male">Male</option>
                                <option value="female">Female</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs uppercase font-bold text-gray-500 mb-1">Weight (kg)</label>
                            <div className="relative">
                                <Weight className="absolute left-3 top-3 text-gray-500" size={16} />
                                <input
                                    type="number"
                                    name="weight"
                                    value={formData.weight}
                                    onChange={handleChange}
                                    className="w-full bg-gray-900 text-white rounded-lg pl-10 p-3 border border-gray-800 focus:border-accent1 focus:outline-none"
                                    placeholder="kg"
                                    required
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs uppercase font-bold text-gray-500 mb-1">Height (cm)</label>
                            <div className="relative">
                                <Ruler className="absolute left-3 top-3 text-gray-500" size={16} />
                                <input
                                    type="number"
                                    name="height"
                                    value={formData.height}
                                    onChange={handleChange}
                                    className="w-full bg-gray-900 text-white rounded-lg pl-10 p-3 border border-gray-800 focus:border-accent1 focus:outline-none"
                                    placeholder="cm"
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs uppercase font-bold text-gray-500 mb-1">Activity Level</label>
                        <div className="relative">
                            <Activity className="absolute left-3 top-3 text-gray-500" size={16} />
                            <select
                                name="activity"
                                value={formData.activity}
                                onChange={handleChange}
                                className="w-full bg-gray-900 text-white rounded-lg pl-10 p-3 border border-gray-800 focus:border-accent1 focus:outline-none appearance-none"
                            >
                                <option value="sedentary">Sedentary (Office Job)</option>
                                <option value="light">Light (1-3 days/week)</option>
                                <option value="moderate">Moderate (3-5 days/week)</option>
                                <option value="active">Active (6-7 days/week)</option>
                                <option value="very_active">Very Active (Physical Job)</option>
                            </select>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="w-full bg-accent1 text-white py-3 rounded-lg font-bold uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-blue-600 transition-colors shadow-[0_0_15px_rgba(59,130,246,0.3)]"
                    >
                        <Save size={18} />
                        Calculate & Save Profile
                    </button>
                </form>
            </motion.div>
        </div>
    );
};

export default BiometricsModal;
