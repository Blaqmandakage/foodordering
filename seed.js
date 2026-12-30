// Adds sample categories and meals. Safe to run more than once:
// existing items (matched by name) are updated, not duplicated.
//
// Run:  node scripts/seed.js
// Wipe the sample meals first:  node scripts/seed.js --reset
require("dotenv").config();
const mongoose = require("mongoose");
const Category = require("../models/Category");
const Meal = require("../models/Meal");

const data = {
  "Rice Dishes": {
    description: "Jollof, fried rice and other rice favourites",
    meals: [
      ["Party Jollof Rice", "Smoky party-style jollof rice", 2000],
      ["Jollof Rice and Chicken", "Jollof rice with grilled chicken", 3500],
      ["Fried Rice and Turkey", "Mixed-vegetable fried rice with fried turkey", 4500],
      ["Coconut Rice", "Rice cooked in coconut milk with prawns", 3800],
      ["Ofada Rice and Ayamase", "Local ofada rice with spicy green pepper stew", 4000],
      ["Native Jollof (Firewood)", "Firewood-style jollof with smoked fish", 3000],
    ],
  },
  "Soups and Swallow": {
    description: "Hearty soups with your choice of swallow",
    meals: [
      ["Egusi Soup and Pounded Yam", "Melon seed soup with assorted meat", 4500],
      ["Efo Riro and Amala", "Spinach stew with amala and ponmo", 3800],
      ["Ogbono Soup and Eba", "Draw soup with assorted meat and eba", 4200],
      ["Okra Soup and Semo", "Fresh okra soup with seafood", 4300],
      ["Banga Soup and Starch", "Palm nut soup with catfish", 5000],
      ["Pepper Soup (Goat Meat)", "Hot and spicy goat meat pepper soup", 3500],
    ],
  },
  "Grills and Proteins": {
    description: "Suya, grilled fish and more",
    meals: [
      ["Beef Suya", "Spicy grilled beef skewers with onions", 2500],
      ["Grilled Chicken (Half)", "Half chicken marinated and grilled", 4500],
      ["Peppered Gizzard", "Fried gizzard tossed in pepper sauce", 2200],
      ["Grilled Catfish", "Whole catfish grilled in spicy sauce", 7500],
      ["Asun (Spicy Goat Meat)", "Smoked and peppered goat meat", 3500],
      ["Grilled Tilapia", "Whole tilapia with pepper sauce", 6000],
    ],
  },
  "Snacks and Small Chops": {
    description: "Quick bites for any time",
    meals: [
      ["Meat Pie", "Flaky pastry filled with minced meat", 800],
      ["Puff Puff (10 pieces)", "Soft, fluffy fried dough balls", 1000],
      ["Chicken Shawarma", "Chicken, vegetables and creamy sauce in a wrap", 3000],
      ["Small Chops Platter", "Spring rolls, samosa, puff puff and chicken wings", 6500],
      ["Plantain Chips", "Crunchy fried plantain slices", 700],
      ["Moi Moi", "Steamed bean pudding with egg", 1200],
    ],
  },
  "Pasta and Noodles": {
    description: "Pasta and noodle dishes",
    meals: [
      ["Jollof Spaghetti", "Spaghetti cooked in jollof sauce", 2500],
      ["Chicken Alfredo Pasta", "Creamy pasta with grilled chicken", 5500],
      ["Stir-fry Noodles", "Noodles with vegetables and chicken strips", 3200],
      ["Indomie Special (Egg and Sausage)", "Instant noodles with egg, sausage and veggies", 2000],
    ],
  },
  "Breakfast": {
    description: "Start your day right",
    meals: [
      ["Akara and Pap", "Bean cakes served with hot pap", 1500],
      ["Yam and Egg Sauce", "Boiled yam with spicy egg sauce", 2500],
      ["Fluffy Pancakes", "Stack of pancakes with syrup", 3000],
      ["Bread and Omelette", "Fresh bread with a vegetable omelette", 2000],
    ],
  },
  "Drinks": {
    description: "Refreshing drinks",
    meals: [
      ["Chapman", "Classic Nigerian fruity cocktail (non-alcoholic)", 1800],
      ["Zobo Drink", "Chilled hibiscus drink with ginger", 800],
      ["Fresh Fruit Smoothie", "Blended fruits with yoghurt", 2500],
      ["Bottled Water", "75cl table water", 300],
      ["Soft Drink (50cl)", "Coke, Fanta or Sprite", 500],
    ],
  },
  "Desserts": {
    description: "Something sweet",
    meals: [
      ["Chocolate Cake Slice", "Rich chocolate cake", 2200],
      ["Ice Cream (2 scoops)", "Vanilla, chocolate or strawberry", 1800],
      ["Fruit Salad", "Fresh seasonal fruits", 1500],
      ["Chin Chin (Pack)", "Crunchy fried pastry snack", 1000],
    ],
  },
};

// Photo search words per meal (falls back to the category words).
// Photos come from loremflickr.com, which picks a food photo matching these words.
const categoryWords = {
  "Rice Dishes": "rice,jollof",
  "Soups and Swallow": "soup,stew,african",
  "Grills and Proteins": "grilled,meat,barbecue",
  "Snacks and Small Chops": "snack,fried,pastry",
  "Pasta and Noodles": "pasta,noodles",
  Breakfast: "breakfast,food",
  Drinks: "drink,juice",
  Desserts: "dessert,cake",
};
const mealWords = {
  "Meat Pie": "meatpie,pie", "Puff Puff (10 pieces)": "donut,fried",
  "Chicken Shawarma": "shawarma,wrap", "Plantain Chips": "plantain,chips",
  "Beef Suya": "suya,skewers", "Grilled Catfish": "grilled,fish", "Grilled Tilapia": "grilled,fish",
  "Grilled Chicken (Half)": "grilled,chicken", "Chicken Alfredo Pasta": "alfredo,pasta",
  "Jollof Spaghetti": "spaghetti", "Fluffy Pancakes": "pancakes", "Chocolate Cake Slice": "chocolate,cake",
  "Ice Cream (2 scoops)": "icecream", "Fruit Salad": "fruit,salad", "Fresh Fruit Smoothie": "smoothie",
  "Bottled Water": "water,bottle", "Soft Drink (50cl)": "soda,drink", "Zobo Drink": "hibiscus,drink",
  "Pepper Soup (Goat Meat)": "pepper,soup", "Fried Rice and Turkey": "fried,rice",
  "Bread and Omelette": "omelette,bread", "Yam and Egg Sauce": "yam,egg",
};
let photoNo = 0;
const photoFor = (mealName, categoryName) =>
  `https://loremflickr.com/640/480/${mealWords[mealName] || categoryWords[categoryName]}?lock=${++photoNo}`;

async function seed() {
  if (!process.env.MONGO_URI) throw new Error("MONGO_URI is missing in .env");
  await mongoose.connect(process.env.MONGO_URI);
  console.log("MongoDB connected");

  let mealCount = 0;
  const names = Object.keys(data);

  if (process.argv.includes("--reset")) {
    const cats = await Category.find({ name: { $in: names } });
    const removed = await Meal.deleteMany({ category: { $in: cats.map((c) => c._id) } });
    console.log(`Removed ${removed.deletedCount} sample meals`);
  }

  for (const name of names) {
    const { description, meals } = data[name];
    const category = await Category.findOneAndUpdate(
      { name },
      { name, description, isActive: true },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
    );

    for (const [mealName, mealDesc, price] of meals) {
      const meal = await Meal.findOneAndUpdate(
        { name: mealName, category: category._id },
        { name: mealName, description: mealDesc, price, category: category._id, isAvailable: true },
        { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
      );
      // Only fill the picture if there isn't one, so your own images are never overwritten
      const url = photoFor(mealName, name);
      if (!meal.image) {
        meal.image = url;
        await meal.save();
      }
      mealCount++;
    }
  }

  console.log(`Done: ${names.length} categories and ${mealCount} meals`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});