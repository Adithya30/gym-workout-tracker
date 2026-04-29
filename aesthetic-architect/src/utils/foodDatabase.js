export const FOOD_DB = [
    // User Requested Basics
    { name: "Egg (Whole)", protein: 6, carbs: 0.6, fats: 5, unit: "number", calories: 72 },
    { name: "White Rice (Cooked)", protein: 2.7, carbs: 28, fats: 0.3, unit: "g", calories: 130 },
    { name: "Chicken Stir Fry", protein: 20, carbs: 5, fats: 8, unit: "g", calories: 165 }, // Approx
    { name: "Beef Stir Fry", protein: 22, carbs: 6, fats: 12, unit: "g", calories: 210 }, // Approx
    { name: "Oats (Cooked)", protein: 2.5, carbs: 12, fats: 1.5, unit: "g", calories: 70 },
    { name: "Sweet Potato (Boiled)", protein: 1.6, carbs: 20, fats: 0.1, unit: "g", calories: 86 },
    { name: "Milk (Whole)", protein: 3.4, carbs: 5, fats: 3.6, unit: "ml", calories: 61 },
    { name: "Black Coffee", protein: 0.3, carbs: 0, fats: 0, unit: "ml", calories: 2 },

    // Kerala Specials
    { name: "Kerala Fish Curry (Seer/Neymeen)", protein: 18, carbs: 4, fats: 8, unit: "g", calories: 160 },
    { name: "Beef Roast (Kerala Style)", protein: 24, carbs: 8, fats: 15, unit: "g", calories: 250 },
    { name: "Chicken Roast (Nadan)", protein: 22, carbs: 5, fats: 12, unit: "g", calories: 220 },
    { name: "Puttu", protein: 4, carbs: 40, fats: 5, unit: "number", calories: 220 }, // Approx for 1 kutti
    { name: "Kadala Curry", protein: 7, carbs: 15, fats: 4, unit: "g", calories: 120 },
    { name: "Appam", protein: 1, carbs: 22, fats: 3, unit: "number", calories: 120 },
    { name: "Idiyappam", protein: 1, carbs: 25, fats: 0.5, unit: "number", calories: 110 },
    { name: "Chappati", protein: 3, carbs: 18, fats: 4, unit: "number", calories: 120 },
    { name: "Roti", protein: 3, carbs: 22, fats: 5, unit: "number", calories: 140 },
    { name: "Alfahm (1 piece)", protein: 25, carbs: 2, fats: 15, unit: "number", calories: 280 }, // Grilled Chicken piece
    { name: "Porotta", protein: 4, carbs: 30, fats: 10, unit: "number", calories: 270 },
    { name: "Dosa (Plain)", protein: 2, carbs: 17, fats: 3, unit: "number", calories: 105 },
    { name: "Sambar", protein: 2, carbs: 8, fats: 1, unit: "ml", calories: 50 },
    { name: "Avial", protein: 2, carbs: 10, fats: 6, unit: "g", calories: 110 },
    { name: "Thoran (Cabbage/Beans)", protein: 2, carbs: 8, fats: 4, unit: "g", calories: 80 },
    { name: "Kappa (Boiled Tapioca)", protein: 1, carbs: 38, fats: 0.3, unit: "g", calories: 160 },
];

export const calculateMacros = (foodName, quantity) => {
    const food = FOOD_DB.find(f => f.name === foodName);
    if (!food) return { protein: 0, carbs: 0, fats: 0 };

    let multiplier = 0;

    if (food.unit === "number") {
        // If unit is "number", quantity IS the multiplier (e.g., 2 eggs)
        multiplier = quantity;
    } else {
        // If unit is "g" or "ml", quantity is divided by 100 (standard is per 100g/ml)
        multiplier = quantity / 100;
    }

    return {
        protein: Math.round(food.protein * multiplier),
        carbs: Math.round(food.carbs * multiplier),
        fats: Math.round(food.fats * multiplier)
    };
};

export const getFoodUnit = (foodName) => {
    const food = FOOD_DB.find(f => f.name === foodName);
    return food ? food.unit : 'g';
}
