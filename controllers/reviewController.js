const mongoose = require("mongoose");
const Review = require("../models/Review");
const Meal = require("../models/Meal");
const Order = require("../models/Order");

const isValidRating = (rating) =>
  Number.isInteger(rating) && rating >= 1 && rating <= 5;

// Create a review (only for meals from a delivered order)
const createReview = async (req, res) => {
  try {
    const { mealId, rating, comment } = req.body || {};

    if (!mealId || !mongoose.isValidObjectId(mealId)) {
      return res.status(400).json({ message: "A valid mealId is required" });
    }

    if (!isValidRating(rating)) {
      return res
        .status(400)
        .json({ message: "Rating must be a whole number from 1 to 5" });
    }

    const meal = await Meal.findById(mealId);

    if (!meal) {
      return res.status(404).json({ message: "Meal not found" });
    }

    // Only customers who received this meal can review it
    const delivered = await Order.exists({
      user: req.user._id,
      status: "delivered",
      "items.meal": mealId,
    });

    if (!delivered) {
      return res.status(403).json({
        message: "You can only review meals from a delivered order",
      });
    }

    const review = await Review.create({
      user: req.user._id,
      meal: mealId,
      rating,
      comment,
    });

    res.status(201).json({ message: "Review added", review });
  } catch (error) {
    if (error.code === 11000) {
      return res
        .status(409)
        .json({ message: "You have already reviewed this meal" });
    }

    const status = error.name === "ValidationError" ? 400 : 500;
    res.status(status).json({
      message: "Failed to add review",
      error: error.message,
    });
  }
};

// Get all reviews for a meal, with the average rating
const getMealReviews = async (req, res) => {
  try {
    const { mealId } = req.params;

    if (!mongoose.isValidObjectId(mealId)) {
      return res.status(400).json({ message: "Invalid meal ID" });
    }

    const reviews = await Review.find({ meal: mealId })
      .populate("user", "firstName lastName")
      .sort({ createdAt: -1 });

    const total = reviews.reduce((sum, r) => sum + r.rating, 0);
    const averageRating = reviews.length
      ? Math.round((total / reviews.length) * 10) / 10
      : 0;

    res.status(200).json({
      count: reviews.length,
      averageRating,
      reviews,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch reviews",
      error: error.message,
    });
  }
};

// Update my own review
const updateReview = async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, comment } = req.body || {};

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid review ID" });
    }

    if (rating === undefined && comment === undefined) {
      return res.status(400).json({ message: "Nothing to update" });
    }

    if (rating !== undefined && !isValidRating(rating)) {
      return res
        .status(400)
        .json({ message: "Rating must be a whole number from 1 to 5" });
    }

    const review = await Review.findOne({ _id: id, user: req.user._id });

    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }

    if (rating !== undefined) review.rating = rating;
    if (comment !== undefined) review.comment = comment;

    await review.save();

    res.status(200).json({ message: "Review updated", review });
  } catch (error) {
    const status = error.name === "ValidationError" ? 400 : 500;
    res.status(status).json({
      message: "Failed to update review",
      error: error.message,
    });
  }
};

// Delete a review (the owner, or an admin)
const deleteReview = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid review ID" });
    }

    const filter =
      req.user.role === "admin"
        ? { _id: id }
        : { _id: id, user: req.user._id };

    const review = await Review.findOneAndDelete(filter);

    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }

    res.status(200).json({ message: "Review deleted" });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete review",
      error: error.message,
    });
  }
};

module.exports = {
  createReview,
  getMealReviews,
  updateReview,
  deleteReview,
};