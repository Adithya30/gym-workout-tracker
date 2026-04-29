import { db } from '../firebase';
import { collection, addDoc, query, where, getDocs, orderBy, limit, Timestamp, doc, updateDoc, setDoc, getDoc } from "firebase/firestore";

// Collection references
const USERS_COLLECTION = "users";
const WORKOUTS_COLLECTION = "workouts";

/**
 * Save a completed workout session
 * @param {string} userId - Auth user ID
 * @param {object} sessionData - { date: Date, exercises: Array, totalVolume: number }
 */
export const saveWorkoutSession = async (userId, sessionData) => {
    try {
        const docRef = await addDoc(collection(db, USERS_COLLECTION, userId, WORKOUTS_COLLECTION), {
            ...sessionData,
            createdAt: Timestamp.fromDate(new Date()),
        });
        console.log("Workout saved with ID: ", docRef.id);
        return docRef.id;
    } catch (e) {
        console.error("Error adding workout: ", e);
        throw e;
    }
};

/**
 * Get the User's Personal Best (Max Volume) for a specific exercise
 * @param {string} userId 
 * @param {string} exerciseName 
 * @returns {number} previous volume or 0
 */
export const getPersonalBest = async (userId, exerciseName) => {
    try {
        // This is a simplified approach. Ideally, you'd keep a separate "stats" collection 
        // updated via Cloud Functions to avoid heavy queries. 
        // For now, we'll query past workouts.
        // Querying all workouts to find max volume is inefficient at scale.
        // BETTER APPROACH: Verify if we have a direct "records" collection or field.

        // Let's assume we store a 'records' subcollection for fast lookup
        const q = query(
            collection(db, USERS_COLLECTION, userId, "records"),
            where("exerciseName", "==", exerciseName),
            limit(1)
        );

        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
            return querySnapshot.docs[0].data().maxVolume;
        }
        return 0;
    } catch (error) {
        console.error("Error fetching PB:", error);
        return 0;
    }
};

/**
 * Update Personal Best if current volume is higher
 * @param {string} userId 
 * @param {string} exerciseName 
 * @param {number} newVolume 
 */
export const updatePersonalBest = async (userId, exerciseName, newVolume) => {
    try {
        const recordsRef = collection(db, USERS_COLLECTION, userId, "records");
        const q = query(recordsRef, where("exerciseName", "==", exerciseName), limit(1));
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
            // Create new record
            await addDoc(recordsRef, {
                exerciseName,
                maxVolume: newVolume,
                lastUpdated: Timestamp.now()
            });
        } else {
            const doc = querySnapshot.docs[0];
            const currentMax = doc.data().maxVolume;

            if (newVolume > currentMax) {
                await updateDoc(doc(db, USERS_COLLECTION, userId, "records", doc.id), {
                    maxVolume: newVolume,
                    lastUpdated: Timestamp.now()
                });
            }
        }
    } catch (e) {
        console.error("Error updating PB:", e);
    }
};

/**
 * Fetch workout history for a user
 * @param {string} userId 
 * @returns {Array} List of workout sessions
 */
export const getWorkoutHistory = async (userId) => {
    try {
        const workoutsRef = collection(db, USERS_COLLECTION, userId, WORKOUTS_COLLECTION);
        const q = query(workoutsRef, orderBy("createdAt", "desc"), limit(20));
        const querySnapshot = await getDocs(q);

        return querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    } catch (e) {
        console.error("Error fetching history:", e);
        return [];
    }
};

/**
 * Save user profile (biometrics, TDEE)
 * @param {string} userId
 * @param {object} profileData
 */
export const saveUserProfile = async (userId, profileData) => {
    try {
        const userRef = doc(db, USERS_COLLECTION, userId);
        await setDoc(userRef, { profile: profileData }, { merge: true });
    } catch (e) {
        console.error("Error saving profile:", e);
    }
};

/**
 * Get user profile
 * @param {string} userId
 * @returns {object|null}
 */
export const getUserProfile = async (userId) => {
    try {
        const userRef = doc(db, USERS_COLLECTION, userId);
        const docSnap = await getDoc(userRef);
        if (docSnap.exists() && docSnap.data().profile) {
            return docSnap.data().profile;
        }
        return null;
    } catch (e) {
        console.error("Error fetching profile:", e);
        throw e;
    }
};
