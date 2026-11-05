import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, index: true },
    quantity: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    mrp: { type: Number, default: null },
    discount: { type: Number, default: null },
    image: { type: String, required: true },
    inStock: { type: Boolean, default: true },
    deliveryTime: { type: String, default: "14 minutes" },
  },
  { timestamps: true }
);

export default mongoose.model("Product", productSchema);
