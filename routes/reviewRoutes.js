const express = require("express");
const router = express.Router();

const {
  createReview,
  getMealReviews,
  updateReview,
  deleteReview,
} = require("../controllers/reviewController");

const { protect } = require("../middleware/authMiddleware");

// Anyone can read a meal's reviews
router.get("/meal/:mealId", getMealReviews);

// Logged-in users only
router.post("/", protect, createReview);
router.put("/:id", protect, updateReview);
router.delete("/:id", protect, deleteReview);

module.exports = router;