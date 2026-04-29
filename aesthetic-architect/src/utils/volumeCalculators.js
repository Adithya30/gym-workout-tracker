export const calculateVolume = (weight, reps, sets) => {
    if (!weight || !reps || !sets) return 0;
    return parseFloat(weight) * parseInt(reps) * parseInt(sets);
};

export const calculateCalories = (volume, durationSeconds = 0) => {
    // 1. Volume-based burn: ~0.03 kcal per kg lifted (very rough estimate for intensity)
    const volumeBurn = volume * 0.03;

    // 2. Duration-based burn: ~0.05 kcal per second (assuming moderate-high intensity lifting)
    // This equals ~3 kcal per minute, which is typical for weight training (excluding rest)
    const durationBurn = durationSeconds * 0.05;

    return Math.round(volumeBurn + durationBurn);
};

export const checkProgressiveOverload = (currentVolume, previousVolume) => {
    if (!previousVolume) return true; // First time is always a record? Or maybe false? Let's say true for motivation.
    return currentVolume > previousVolume;
};
