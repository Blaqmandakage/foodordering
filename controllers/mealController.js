const mongoose = require("mongoose");
const Meal = require("../models/Meal");
const Category = require("../models/Category");

// Create meal
const createMeal = async (req, res) => {
  try {
    const { name, description, price, image, category } = req.body || {};

    if (!name || price === undefined || !category) {
      return res.status(400).json({
        message: "Name, price and category are required",
      });
    }

    if (!mongoose.isValidObjectId(category)) {
      return res.status(400).json({ message: "Invalid category ID" });
    }

    const existingCategory = await Category.findOne({
      _id: category,
      isActive: true,
    });

    if (!existingCategory) {
      return res.status(404).json({ message: "Category not found" });
    }

    const meal = await Meal.create({
      name,
      description,
      price,
      image,
      category,
    });

    res.status(201).json({ message: "Meal created successfully", meal });
  } catch (error) {
    const status = error.name === "ValidationError" ? 400 : 500;
    res.status(status).json({
      message: "Failed to create meal",
      error: error.message,
    });
  }
};

// Get all available meals
const getMeals = async (req, res) => {
  try {
    const meals = await Meal.find({ isAvailable: true })
      .populate("category", "name")
      .sort({ name: 1 });

    res.status(200).json({ count: meals.length, meals });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch meals",
      error: error.message,
    });
  }
};

// Get one meal
const getMealById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid meal ID" });
    }

    const meal = await Meal.findById(id).populate("category", "name");

    if (!meal) {
      return res.status(404).json({ message: "Meal not found" });
    }

    res.status(200).json({ meal });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch meal",
      error: error.message,
    });
  }
};

// Update meal
const updateMeal = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid meal ID" });
    }

    const allowed = [
      "name",
      "description",
      "price",
      "image",
      "category",
      "isAvailable",
    ];
    const updates = {};
    for (const field of allowed) {
      if (req.body && req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: "No valid fields to update" });
    }

    if (updates.category !== undefined) {
      if (!mongoose.isValidObjectId(updates.category)) {
        return res.status(400).json({ message: "Invalid category ID" });
      }

      const existingCategory = await Category.findOne({
        _id: updates.category,
        isActive: true,
      });

      if (!existingCategory) {
        return res.status(404).json({ message: "Category not found" });
      }
    }

    const meal = await Meal.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    }).populate("category", "name");

    if (!meal) {
      return res.status(404).json({ message: "Meal not found" });
    }

    res.status(200).json({ message: "Meal updated successfully", meal });
  } catch (error) {
    const status = error.name === "ValidationError" ? 400 : 500;
    res.status(status).json({
      message: "Failed to update meal",
      error: error.message,
    });
  }
};

// Delete meal
const deleteMeal = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid meal ID" });
    }

    const meal = await Meal.findByIdAndDelete(id);

    if (!meal) {
      return res.status(404).json({ message: "Meal not found" });
    }

    res.status(200).json({ message: "Meal deleted successfully" });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete meal",
      error: error.message,
    });
  }
};

module.exports = {
  createMeal,
  getMeals,
  getMealById,
  updateMeal,
  deleteMeal,
};