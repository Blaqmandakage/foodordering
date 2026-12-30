const express = require("express");
const router = express.Router();

const {
  createMeal,
  getMeals,
  getMealById,
  updateMeal,
  deleteMeal,
} = require("../controllers/mealController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

router.post("/", protect, authorizeRoles("admin"), createMeal);
router.get("/", getMeals);
router.get("/:id", getMealById);
router.put("/:id", protect, authorizeRoles("admin"), updateMeal);
router.delete("/:id", protect, authorizeRoles("admin"), deleteMeal);

module.exports = router;