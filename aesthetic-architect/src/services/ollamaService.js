import axios from 'axios';

// Default proxy for local dev
const DEFAULT_API_URL = '/api/ollama/api/generate';
const DEFAULT_TAGS_URL = '/api/ollama/api/tags';

// Helper to get current base URL
const getBaseUrl = () => {
    // Check if user has set a custom URL (e.g., Ngrok)
    const customUrl = localStorage.getItem('ollama_custom_url');
    // If customUrl is set (e.g., https://xyz.ngrok.io), we append /api/generate
    return customUrl ? customUrl : '';
};

const getGenerateUrl = () => {
    const base = getBaseUrl();
    // If base exists, use it + /api/generate. Else use default local proxy.
    return base ? `${base}/api/generate` : DEFAULT_API_URL;
};

const getTagsUrl = () => {
    const base = getBaseUrl();
    return base ? `${base}/api/tags` : DEFAULT_TAGS_URL;
};

let CURRENT_MODEL = 'llama3.2'; // Default, but will try to detect first

/**
 * Fetch available models from Ollama to ensure we use one that exists
 */
export const initializeOllama = async () => {
    try {
        const response = await axios.get(getTagsUrl());
        if (response.data && response.data.models && response.data.models.length > 0) {
            // Prefer llama3.2, else take the first one
            const models = response.data.models.map(m => m.name);
            if (models.includes('llama3.2')) {
                CURRENT_MODEL = 'llama3.2';
            } else {
                CURRENT_MODEL = models[0];
                console.log(`Defaulting to detected model: ${CURRENT_MODEL}`);
            }
        }
    } catch (e) {
        console.warn("Could not fetch Ollama models. Using default:", CURRENT_MODEL);
    }
};

// Initialize immediately
initializeOllama();

/**
 * Parsing helper to extract JSON from AI response
 */
const extractJSON = (text) => {
    try {
        // Find best start/end for object or array
        const startObject = text.indexOf('{');
        const startArray = text.indexOf('[');

        let start = -1;
        let end = -1;

        // Prioritize array if it appears before object, or if object doesn't exist
        if (startArray !== -1 && (startObject === -1 || startArray < startObject)) {
            start = startArray;
            end = text.lastIndexOf(']');
        } else if (startObject !== -1) {
            start = startObject;
            end = text.lastIndexOf('}');
        }

        if (start === -1 || end === -1) return null;

        const jsonStr = text.substring(start, end + 1);
        return JSON.parse(jsonStr);
    } catch (e) {
        console.error("Failed to parse AI JSON:", e);
        return null;
    }
};

/**
 * Search for food nutrition using Ollama
 * @param {string} query
 * @returns {Promise<object|null>}
 */
export const searchFoodAI = async (query) => {
    const prompt = `
    You are a nutrition database.
    User Query: "${query}"
    
    Return ONLY a JSON object with the nutritional info for 100g (or 1 unit if applicable) of this food.
    Format similar to:
    {
      "name": "Standardized Name",
      "protein": 0, (grams)
      "carbs": 0, (grams)
      "fats": 0, (grams)
      "calories": 0, (kcal)
      "unit": "g"Or "number" if it's a discrete item like an egg or fruit
    }
    
    Do not add any text outside the JSON.
  `;

    try {
        const response = await axios.post(getGenerateUrl(), {
            model: CURRENT_MODEL,
            prompt: prompt,
            stream: false
        });

        return extractJSON(response.data.response);
    } catch (error) {
        console.error("Ollama Search Error:", error);
        return null;
    }
};

/**
 * Get food recommendations to fill macro gap
 * @param {object} remainingMacros { protein, carbs, fats }
 * @returns {Promise<Array>}
 */
export const getRecommendationsAI = async (remaining) => {
    const prompt = `
    I need to eat:
    - ${remaining.protein}g Protein
    - ${remaining.carbs}g Carbs
    - ${remaining.fats}g Fats
    
    Suggest 3 distinct foods (with portion sizes) that would help me hit these targets.
    Return ONLY a JSON array of objects.
    Format:
    [
      {
        "name": "Food Name",
        "quantity": 0, (grams or count)
        "unit": "g" or "number",
        "protein": 0,
        "carbs": 0,
        "fats": 0,
        "calories": 0,
        "reason": "High in protein to match your deficit"
      }
    ]
    
    Do not add any text outside the JSON.
  `;

    try {
        const response = await axios.post(getGenerateUrl(), {
            model: CURRENT_MODEL,
            prompt: prompt,
            stream: false
        });

        const data = extractJSON(response.data.response);
        return Array.isArray(data) ? data : [];
    } catch (error) {
        console.error("Ollama Recommend Error:", error);
        return [];
    }
};
