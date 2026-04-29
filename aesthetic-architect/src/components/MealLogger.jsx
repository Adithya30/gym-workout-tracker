import React, { useState } from 'react';
import { FOOD_DB, calculateMacros, getFoodUnit } from '../utils/foodDatabase';
import { searchFoodAI } from '../services/ollamaService';
import { Plus, Utensils, Sparkles, Loader } from 'lucide-react';

const MealLogger = ({ onAddMacros }) => {
    const [selectedFood, setSelectedFood] = useState('');
    const [quantity, setQuantity] = useState('');
    const [previewMacros, setPreviewMacros] = useState(null);
    const [isAIMode, setIsAIMode] = useState(false);
    const [aiQuery, setAiQuery] = useState('');
    const [aiLoading, setAiLoading] = useState(false);
    const [aiResult, setAiResult] = useState(null);

    const handleFoodChange = (e) => {
        const food = e.target.value;
        setSelectedFood(food);
        if (food && quantity) {
            setPreviewMacros(calculateMacros(food, quantity));
        } else {
            setPreviewMacros(null);
        }
    };

    const handleQuantityChange = (e) => {
        const qty = e.target.value;
        setQuantity(qty);

        if (isAIMode && aiResult && qty) {
            // Proportional calculation for AI result
            const ratio = qty / (aiResult.unit === 'number' ? 1 : 100);
            setPreviewMacros({
                protein: Math.round(aiResult.protein * ratio),
                carbs: Math.round(aiResult.carbs * ratio),
                fats: Math.round(aiResult.fats * ratio)
            });
        } else if (!isAIMode && selectedFood && qty) {
            setPreviewMacros(calculateMacros(selectedFood, qty));
        } else {
            setPreviewMacros(null);
        }
    };

    const handleAISearch = async () => {
        if (!aiQuery) return;
        setAiLoading(true);
        setAiResult(null);
        setPreviewMacros(null);

        const result = await searchFoodAI(aiQuery);
        if (result) {
            setAiResult(result);
            // Auto-set quantity if result implies it, else default 100
            setQuantity(result.unit === 'number' ? '1' : '100');
            setPreviewMacros({
                protein: result.protein,
                carbs: result.carbs,
                fats: result.fats
            });
        }
        setAiLoading(false);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (previewMacros) {
            onAddMacros(previewMacros);
            // Reset form
            onAddMacros(previewMacros);
            // Reset form
            setSelectedFood('');
            setQuantity('');
            setPreviewMacros(null);
            setAiQuery('');
            setAiResult(null);
        }
    };

    return (
        <div className="bg-card p-6 rounded-2xl border border-gray-800">
            <h3 className="text-xl font-black italic uppercase tracking-tighter text-white mb-6 flex items-center gap-2">
                <Utensils className="text-accent2" size={24} />
                Meal Logger
            </h3>

            <div className="space-y-4">
                {/* Unified Search Input */}
                <div>
                    <label className="block text-xs uppercase font-bold text-gray-500 mb-1">Search Food (Database or AI)</label>
                    <div className="flex gap-2 relative">
                        <div className="relative w-full">
                            <input
                                type="text"
                                value={isAIMode ? aiQuery : selectedFood}
                                onChange={(e) => {
                                    if (isAIMode) {
                                        setAiQuery(e.target.value);
                                    } else {
                                        handleFoodChange(e);
                                    }
                                }}
                                onClick={() => !isAIMode && setSelectedFood('')} // Clear to search
                                placeholder={isAIMode ? "Describe meal (e.g. 2 eggs)" : "Search database..."}
                                className="w-full bg-gray-900 text-white rounded-lg p-3 pl-10 border border-gray-800 focus:border-accent1 focus:outline-none"
                            />
                            <div className="absolute left-3 top-3.5 text-gray-500">
                                {isAIMode ? <Sparkles size={16} /> : <Utensils size={16} />}
                            </div>
                        </div>

                        <button
                            onClick={() => {
                                setIsAIMode(!isAIMode);
                                setAiQuery('');
                                setAiResult(null);
                                setSelectedFood('');
                            }}
                            className={`p-3 rounded-lg border transition-colors ${isAIMode ? 'bg-accent1 text-white border-accent1' : 'bg-gray-800 text-gray-400 border-gray-700 hover:text-white'
                                }`}
                            title={isAIMode ? "Switch to Manual DB" : "Switch to AI Search"}
                        >
                            {isAIMode ? <Utensils size={20} /> : <Sparkles size={20} />}
                        </button>
                    </div>

                    {/* AI Search Action */}
                    {isAIMode && (
                        <div className="mt-2">
                            <button
                                onClick={handleAISearch}
                                disabled={aiLoading || !aiQuery}
                                className="w-full py-2 bg-accent1/20 text-accent1 border border-accent1/50 rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-accent1 hover:text-white transition-colors flex items-center justify-center gap-2"
                            >
                                {aiLoading ? <Loader className="animate-spin" size={14} /> : <Sparkles size={14} />}
                                Identify with AI
                            </button>
                        </div>
                    )}

                    {/* Local DB Filter Results (Dropdown simulation could go here, but native select is fine for now if we sync state) */}
                    {!isAIMode && (
                        <div className="mt-2">
                            <select
                                value={selectedFood}
                                onChange={handleFoodChange}
                                className="w-full bg-gray-800 text-gray-300 text-sm rounded-lg p-2 border border-gray-700 focus:outline-none"
                            >
                                <option value="">Or select from list...</option>
                                {FOOD_DB.map(f => (
                                    <option key={f.name} value={f.name}>{f.name}</option>
                                ))}
                            </select>
                        </div>
                    )}

                    {/* AI Result Display */}
                    {aiResult && isAIMode && (
                        <div className="mt-3 bg-green-900/20 border border-green-900/50 p-3 rounded-lg flex justify-between items-center text-green-400 text-xs">
                            <span className="font-bold">{aiResult.name}</span>
                            <span>{aiResult.calories} kcal / {aiResult.unit === 'number' ? 'item' : '100g'}</span>
                        </div>
                    )}
                </div>

                {/* Quantity Input */}
                <div>
                    <label className="block text-xs uppercase font-bold text-gray-500 mb-1">
                        Quantity ({isAIMode ? (aiResult?.unit || 'g') : (selectedFood ? getFoodUnit(selectedFood) : 'g')})
                    </label>
                    <input
                        type="number"
                        value={quantity}
                        onChange={handleQuantityChange}
                        placeholder={(isAIMode && aiResult?.unit === 'number') || (!isAIMode && selectedFood && getFoodUnit(selectedFood) === 'number') ? "e.g. 2" : "e.g. 200"}
                        className="w-full bg-gray-900 text-white rounded-lg p-3 border border-gray-800 focus:border-accent2 focus:outline-none"
                    />
                </div>

                {/* Macro Preview */}
                {previewMacros && (
                    <div className="flex gap-4 text-xs font-mono text-gray-400 bg-gray-900/50 p-2 rounded-lg">
                        <span>P: <span className="text-white">{previewMacros.protein}g</span></span>
                        <span>C: <span className="text-white">{previewMacros.carbs}g</span></span>
                        <span>F: <span className="text-white">{previewMacros.fats}g</span></span>
                    </div>
                )}

                <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={!previewMacros}
                    className={`w-full py-3 rounded-lg font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${previewMacros
                        ? 'bg-accent2 text-white hover:bg-emerald-600 shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                        : 'bg-gray-800 text-gray-500 cursor-not-allowed'
                        }`}
                >
                    <Plus size={18} />
                    Add Fuel
                </button>
            </div>
        </div>
    );
};

export default MealLogger;
