const express = require("express");
const router = express.Router();

const {
  placeOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
  getAllOrders,
  updateOrderStatus,
} = require("../controllers/orderController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

// Every order route needs a logged-in user
router.use(protect);

// Customer routes
router.post("/", placeOrder);
router.get("/my-orders", getMyOrders);
router.put("/:id/cancel", cancelOrder);

// Admin routes
router.get("/", authorizeRoles("admin"), getAllOrders);
router.put("/:id/status", authorizeRoles("admin"), updateOrderStatus);

// Owner or admin (kept last so it doesn't swallow the routes above)
router.get("/:id", getOrderById);

module.exports = router;