export const WORKOUT_PLANS = {
    Push: [
        { name: "Bench Press", defaultSets: 3, defaultReps: 8, burnRate: 0.04 },
        { name: "Overhead Press", defaultSets: 3, defaultReps: 10, burnRate: 0.04 },
        { name: "Incline Dumbbell Press", defaultSets: 3, defaultReps: 10, burnRate: 0.035 },
        { name: "Tricep Extension", defaultSets: 4, defaultReps: 12, burnRate: 0.02 },
        { name: "Lateral Raise", defaultSets: 4, defaultReps: 15, burnRate: 0.02 },
    ],
    Pull: [
        { name: "Deadlift", defaultSets: 3, defaultReps: 5, burnRate: 0.06 },
        { name: "Pull Up", defaultSets: 3, defaultReps: 8, burnRate: 0.05 }, // Higher since moving bodyweight
        { name: "Barbell Row", defaultSets: 3, defaultReps: 10, burnRate: 0.04 },
        { name: "Dumbbell Curl", defaultSets: 4, defaultReps: 12, burnRate: 0.02 },
        { name: "Face Pull", defaultSets: 4, defaultReps: 15, burnRate: 0.025 },
    ],
    Legs: [
        { name: "Squat", defaultSets: 3, defaultReps: 5, burnRate: 0.06 },
        { name: "Romanian Deadlift", defaultSets: 3, defaultReps: 10, burnRate: 0.05 },
        { name: "Leg Press", defaultSets: 3, defaultReps: 12, burnRate: 0.05 },
        { name: "Leg Extension", defaultSets: 3, defaultReps: 15, burnRate: 0.025 },
        { name: "Calf Raise", defaultSets: 4, defaultReps: 20, burnRate: 0.02 },
    ]
};

export const ROTATION_ORDER = ["Push", "Pull", "Legs"];

export const getNextWorkoutType = (lastWorkoutType) => {
    if (!lastWorkoutType) return "Push"; // Default to Push
    const currentIndex = ROTATION_ORDER.indexOf(lastWorkoutType);
    if (currentIndex === -1) return "Push";
    const nextIndex = (currentIndex + 1) % ROTATION_ORDER.length;
    return ROTATION_ORDER[nextIndex];
};
