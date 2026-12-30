const mongoose = require("mongoose");

const mealSchema = new mongoose.Schema(
  {
    name: {
         type: String, 
         required: true, 
         trim: true 
    },
    description: { 
        type: String, 
        default: "" 
    },
    price: { 
        type: Number, 
        required: true, 
        min: 0 
    },
    image: { 
        type: String,
         default: "" 
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    isAvailable: { 
        type: Boolean, 
        default: true 
    },
  },
  { timestamps: true }
);

const Meal = mongoose.model("Meal", mealSchema);

module.exports = Meal;
