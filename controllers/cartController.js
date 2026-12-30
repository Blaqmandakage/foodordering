const mongoose = require("mongoose");
const Cart = require("../models/Cart");
const Meal = require("../models/Meal");

// Load a cart with meal details and work out the total
const buildCartResponse = async (userId) => {
  const cart = await Cart.findOne({ user: userId }).populate(
    "items.meal",
    "name price image isAvailable"
  );

  if (!cart) {
    return { items: [], totalItems: 0, totalPrice: 0 };
  }

  // Skip meals that were deleted after being added
  const items = cart.items.filter((item) => item.meal);

  const totalPrice = items.reduce(
    (sum, item) => sum + item.meal.price * item.quantity,
    0
  );
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  return { items, totalItems, totalPrice };
};

// Add a meal to the cart
const addToCart = async (req, res) => {
  try {
    const { mealId, quantity = 1 } = req.body || {};

    if (!mealId || !mongoose.isValidObjectId(mealId)) {
      return res.status(400).json({ message: "A valid mealId is required" });
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res
        .status(400)
        .json({ message: "Quantity must be a whole number of 1 or more" });
    }

    const meal = await Meal.findById(mealId);

    if (!meal || !meal.isAvailable) {
      return res.status(404).json({ message: "Meal not available" });
    }

    let cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }

    const existing = cart.items.find((item) => item.meal.equals(mealId));

    if (existing) {
      existing.quantity += quantity;
    } else {
      cart.items.push({ meal: mealId, quantity });
    }

    await cart.save();

    const result = await buildCartResponse(req.user._id);
    res.status(200).json({ message: "Meal added to cart", cart: result });
  } catch (error) {
    res.status(500).json({
      message: "Failed to add to cart",
      error: error.message,
    });
  }
};

// Get my cart
const getCart = async (req, res) => {
  try {
    const result = await buildCartResponse(req.user._id);
    res.status(200).json({ cart: result });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch cart",
      error: error.message,
    });
  }
};

// Change the quantity of a meal in the cart
const updateCartItem = async (req, res) => {
  try {
    const { mealId } = req.params;
    const { quantity } = req.body || {};

    if (!mongoose.isValidObjectId(mealId)) {
      return res.status(400).json({ message: "Invalid meal ID" });
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res
        .status(400)
        .json({ message: "Quantity must be a whole number of 1 or more" });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    const item = cart && cart.items.find((i) => i.meal.equals(mealId));

    if (!item) {
      return res.status(404).json({ message: "Meal not in cart" });
    }

    item.quantity = quantity;
    await cart.save();

    const result = await buildCartResponse(req.user._id);
    res.status(200).json({ message: "Cart updated", cart: result });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update cart",
      error: error.message,
    });
  }
};

// Remove one meal from the cart
const removeFromCart = async (req, res) => {
  try {
    const { mealId } = req.params;

    if (!mongoose.isValidObjectId(mealId)) {
      return res.status(400).json({ message: "Invalid meal ID" });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    const index = cart ? cart.items.findIndex((i) => i.meal.equals(mealId)) : -1;

    if (index === -1) {
      return res.status(404).json({ message: "Meal not in cart" });
    }

    cart.items.splice(index, 1);
    await cart.save();

    const result = await buildCartResponse(req.user._id);
    res.status(200).json({ message: "Meal removed from cart", cart: result });
  } catch (error) {
    res.status(500).json({
      message: "Failed to remove from cart",
      error: error.message,
    });
  }
};

// Empty the cart
const clearCart = async (req, res) => {
  try {
    await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });
    res.status(200).json({ message: "Cart cleared" });
  } catch (error) {
    res.status(500).json({
      message: "Failed to clear cart",
      error: error.message,
    });
  }
};

module.exports = {
  addToCart,
  getCart,
  updateCartItem,
  removeFromCart,
  clearCart,
};