import React, { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { auth } from './firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import Login from './components/Auth/Login';
import ExerciseCard from './components/ExerciseCard';
import MacroTracker from './components/MacroTracker';
import RestTimer from './components/RestTimer';
import SkeletonCard from './components/SkeletonCard';
import { motion, AnimatePresence } from 'framer-motion';
import { LogOut, Dumbbell, History, Activity, ChevronDown, Settings } from 'lucide-react';
import { saveWorkoutSession, getPersonalBest, updatePersonalBest, getWorkoutHistory, getUserProfile, saveUserProfile } from './services/firestoreService';
import { WORKOUT_PLANS, ROTATION_ORDER, getNextWorkoutType } from './utils/workoutPlans';
import confetti from 'canvas-confetti';
import { Flame } from 'lucide-react';
import MealLogger from './components/MealLogger';
import AIRecommender from './components/AIRecommender';
import { RotateCcw } from 'lucide-react';

const WorkoutHistory = lazy(() => import('./components/WorkoutHistory'));
const BiometricsModal = lazy(() => import('./components/BiometricsModal'));

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('workout'); // 'workout' | 'history'

  const [currentPlan, setCurrentPlan] = useState('Push');
  const [exercises, setExercises] = useState([]);

  // Daily Macros State & Profile
  const [dailyMacros, setDailyMacros] = useState({ protein: 0, carbs: 0, fats: 0, calories: 0 });
  const [sessionBurn, setSessionBurn] = useState(0);
  const [userProfile, setUserProfile] = useState(null);
  const [showBiometrics, setShowBiometrics] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [customAiUrl, setCustomAiUrl] = useState(localStorage.getItem('ollama_custom_url') || '');

  const handleAddMacros = useCallback((macros) => {
    setDailyMacros(prev => {
      const p = prev.protein + macros.protein;
      const c = prev.carbs + macros.carbs;
      const f = prev.fats + macros.fats;
      const cal = prev.calories + (macros.protein * 4) + (macros.carbs * 4) + (macros.fats * 9);

      return {
        protein: Math.round(p * 100) / 100,
        carbs: Math.round(c * 100) / 100,
        fats: Math.round(f * 100) / 100,
        calories: Math.round(cal * 100) / 100
      };
    });
  }, []);

  const handleClearFuel = useCallback(() => {
    if (window.confirm("Are you sure you want to clear your entire fuel log for today?")) {
      setDailyMacros({ protein: 0, carbs: 0, fats: 0, calories: 0 });
    }
  }, []);

  const handleSaveProfile = useCallback(async (data) => {
    if (!user) return;
    try {
      await saveUserProfile(user.uid, data);
      localStorage.setItem(`user_profile_${user.uid}`, JSON.stringify(data)); // Backup
      setUserProfile(data);
      setShowBiometrics(false);
    } catch (error) {
      console.error("Failed to save profile:", error);
      // Still update local state so user can continue
      setUserProfile(data);
      setShowBiometrics(false);
    }
  }, [user]);

  // Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);

      if (user) {
        try {
          // Try fetching User Profile
          const profile = await getUserProfile(user.uid);
          if (profile) {
            setUserProfile(profile);
            // Update local backup
            localStorage.setItem(`user_profile_${user.uid}`, JSON.stringify(profile));
          } else {
            setShowBiometrics(true);
          }
        } catch (error) {
          console.warn("Offline or Error fetching profile. Trying local backup.");
          const savedProfile = localStorage.getItem(`user_profile_${user.uid}`);
          if (savedProfile) {
            setUserProfile(JSON.parse(savedProfile));
          } else {
            // If we really can't find anything, we might assume new user? 
            // Or better, do nothing and let them carry on with defaults or show a gentle warning.
            // showing biometrics might be annoying if they just have bad internet.
            // Let's check if the error is explicitly "offline"
            if (error.code === 'unavailable' || error.message.includes('offline')) {
              console.log("App is offline, skipping biometrics prompt.");
            } else {
              setShowBiometrics(true);
            }
          }
        }
      }

      setLoading(false);
    });
    return unsubscribe;
  }, []);

  // Load rotation based on history
  useEffect(() => {
    if (user) {
      const loadRotation = async () => {
        const history = await getWorkoutHistory(user.uid);
        if (history.length > 0) {
          const lastType = history[0].workoutType;
          const nextType = getNextWorkoutType(lastType);
          setCurrentPlan(nextType);
        }
      };
      loadRotation();
    }
  }, [user]);

  // Load exercises when plan changes
  useEffect(() => {
    const loadExercises = async () => {
      if (!user) return;
      const planExercises = WORKOUT_PLANS[currentPlan] || [];

      // Fetch PBs for these exercises
      const loadedExercises = await Promise.all(planExercises.map(async (ex, index) => {
        const pb = await getPersonalBest(user.uid, ex.name);
        return {
          id: index,
          name: ex.name,
          previousVolume: pb,
          burnRate: ex.burnRate || 0.03, // Default burn rate
          // We could also pass default sets/reps if ExerciseCard supported it
        };
      }));
      setExercises(loadedExercises);
    };
    loadExercises();
  }, [user, currentPlan]);

  const handleLogout = useCallback(() => {
    signOut(auth);
  }, []);

  const handleSaveSet = useCallback(async (data) => {
    if (!user) return;

    // Save to Firestore
    try {
      await saveWorkoutSession(user.uid, {
        exercise: data.exerciseName,
        weight: data.weight,
        reps: data.reps,
        sets: data.sets,
        volume: data.currentVolume,
        calories: data.calories || 0,
        duration: data.duration || 0, // Save duration
        date: new Date(),
        workoutType: currentPlan // Save the plan type (Push/Pull/Legs)
      });

      setSessionBurn(prev => prev + (data.calories || 0));

      // Update PB if needed
      await updatePersonalBest(user.uid, data.exerciseName, data.currentVolume);

      // Update local state if record broken
      setExercises(prev => prev.map(ex => {
        if (ex.name === data.exerciseName && data.currentVolume > ex.previousVolume) {
          // Trigger confetti for PB
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#3b82f6', '#10b981', '#ffffff']
          });
          return { ...ex, previousVolume: data.currentVolume };
        }
        return ex;
      }));

    } catch (error) {
      console.error("Failed to save workout:", error);
    }
  }, [user, currentPlan]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background text-white">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
        >
          <Dumbbell size={48} className="text-accent1" />
        </motion.div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return (
    <div className="min-h-screen bg-background text-white p-4 md:p-8 font-sans">
      <header className="flex justify-between items-center mb-12">
        <div>
          <h1 className="text-3xl font-black italic uppercase tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">
            Aesthetic Architect
          </h1>
          <p className="text-sm text-gray-500 uppercase tracking-widest font-bold flex gap-4">
            <span>Welcome back, {user.displayName || 'Architect'}</span>
            {sessionBurn > 0 && <span className="text-orange-500 flex items-center gap-1"><Flame size={14} fill="currentColor" /> {sessionBurn} kcal burned</span>}
          </p>
        </div>
        <button
          onClick={handleLogout}
          className="p-2 bg-gray-900 rounded-full hover:bg-red-900/50 transition-colors text-gray-400 hover:text-red-500"
        >
          <LogOut size={20} />
        </button>
      </header>

      <main className="max-w-6xl mx-auto space-y-8 pb-24">
        {/* Tab Navigation */}
        <div className="flex gap-4 mb-4 border-b border-gray-800 pb-2">
          <button
            onClick={() => setActiveTab('workout')}
            className={`flex items-center gap-2 px-4 py-2 font-bold uppercase tracking-wider transition-colors ${activeTab === 'workout' ? 'text-accent1 border-b-2 border-accent1' : 'text-gray-500 hover:text-white'}`}
          >
            <Activity size={20} />
            Session
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-2 px-4 py-2 font-bold uppercase tracking-wider transition-colors ${activeTab === 'history' ? 'text-accent2 border-b-2 border-accent2' : 'text-gray-500 hover:text-white'}`}
          >
            <History size={20} />
            Legacy
          </button>
        </div>

        <AnimatePresence mode='wait'>
          {activeTab === 'workout' ? (
            <motion.div
              key="workout"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-12"
            >
              <section className="grid grid-cols-1 md:grid-cols-2 gap-8 relative">
                <div className="space-y-4">
                  <MealLogger onAddMacros={handleAddMacros} />
                  <button
                    onClick={handleClearFuel}
                    className="w-full py-2 bg-red-900/30 text-red-500 border border-red-900/50 rounded-lg hover:bg-red-900/50 transition-colors text-xs uppercase font-bold tracking-wider flex items-center justify-center gap-2"
                  >
                    <RotateCcw size={14} /> Clear Fuel Log
                  </button>

                  <AIRecommender
                    dailyMacros={dailyMacros}
                    tdee={userProfile?.tdee || 2500}
                    targets={{ protein: 150, carbs: 200, fats: 60 }}
                    onAddFood={(food) => handleAddMacros({
                      protein: food.protein,
                      carbs: food.carbs,
                      fats: food.fats
                    })}
                  />
                </div>
                <MacroTracker
                  protein={dailyMacros.protein}
                  carbs={dailyMacros.carbs}
                  fats={dailyMacros.fats}
                  calories={dailyMacros.calories}
                  tdee={userProfile?.tdee || 2500}
                />
              </section>

              <section>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-black italic uppercase tracking-tighter flex items-center gap-2">
                    <span className="w-2 h-8 bg-accent1 rounded-sm"></span>
                    Today's Session
                  </h2>

                  {/* Rotation Selector */}
                  <div className="relative group">
                    <button className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider bg-gray-900 px-4 py-2 rounded-lg border border-gray-800 hover:border-accent1 transition-colors">
                      {currentPlan} Day
                      <ChevronDown size={16} />
                    </button>
                    <div className="absolute right-0 mt-2 w-40 bg-card border border-gray-800 rounded-xl shadow-xl overflow-hidden hidden group-hover:block z-50">
                      {ROTATION_ORDER.map(plan => (
                        <button
                          key={plan}
                          onClick={() => setCurrentPlan(plan)}
                          className={`w-full text-left px-4 py-3 text-sm font-bold uppercase hover:bg-gray-800 transition-colors ${currentPlan === plan ? 'text-accent1' : 'text-gray-400'}`}
                        >
                          {plan}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {loading ? (
                    Array(6).fill(0).map((_, i) => <SkeletonCard key={i} />)
                  ) : exercises.map((ex) => (
                    <ExerciseCard
                      key={ex.id}
                      exerciseName={ex.name}
                      previousVolume={ex.previousVolume}
                      burnRate={ex.burnRate}
                      onSave={handleSaveSet}
                    />
                  ))}
                </div>
              </section>
            </motion.div>
          ) : (
            <motion.div
              key="history"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <Suspense fallback={<div className="text-center text-gray-500">Loading history...</div>}>
                <WorkoutHistory userId={user.uid} />
              </Suspense>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <RestTimer />

      {
        showBiometrics && (
          <Suspense fallback={null}>
            <BiometricsModal onSave={handleSaveProfile} />
          </Suspense>
        )
      }
      {

        showSettings && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-card w-full max-w-md p-6 rounded-2xl border border-gray-800"
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-black italic uppercase text-white">App Settings</h3>
                <button onClick={() => setShowSettings(false)} className="text-gray-500 hover:text-white">
                  <LogOut size={20} className="rotate-45" />
                </button>
              </div>

              <div className="mb-6">
                <label className="block text-xs font-bold uppercase text-gray-500 mb-2">
                  Custom AI URL (Optional)
                </label>
                <p className="text-xs text-gray-600 mb-3">
                  If hosting on Netlify, use Ngrok to tunnel your local Ollama:
                  <code className="block bg-black p-1 mt-1 rounded text-accent2">ngrok http 11434</code>
                </p>
                <input
                  type="text"
                  value={customAiUrl}
                  onChange={(e) => setCustomAiUrl(e.target.value)}
                  placeholder="https://....ngrok-free.app"
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg p-3 text-white focus:border-accent1 outline-none font-mono text-sm"
                />
              </div>

              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowSettings(false)}
                  className="px-4 py-2 text-gray-400 font-bold uppercase hover:text-white"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    localStorage.setItem('ollama_custom_url', customAiUrl);
                    window.location.reload();
                  }}
                  className="px-6 py-2 bg-accent1 text-black font-bold uppercase rounded-lg hover:bg-white transition-colors"
                >
                  Save & Reload
                </button>
              </div>
            </motion.div>
          </div>
        )
      }
    </div >
  );
}

export default App;
