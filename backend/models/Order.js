import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
        productId: String,
        name: String,
        price: Number,
        quantity: Number,
      },
    ],
    address: {
      label: String,
      street: String,
      city: String,
      pincode: String,
      phone: String,
    },
    total: { type: Number, required: true, min: 0 },
    paymentMethod: {
      type: String,
      enum: ["cod", "online", "razorpay"],
      default: "cod",
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed"],
      default: "pending",
    },
    status: {
      type: String,
      enum: [
        "Placed",
        "Confirmed",
        "Preparing",
        "Out for Delivery",
        "Delivered",
        "Cancelled",
      ],
      default: "Placed",
    },
    razorpayOrderId: { type: String, default: null },
    razorpayPaymentId: { type: String, default: null },
    razorpaySignature: { type: String, default: null },
    couponCode: { type: String, default: null },
    discount: { type: Number, default: 0 },
    assignedRider: {
      name: String,
      phone: String,
      vehicleNumber: String,
      riderId: { type: mongoose.Schema.Types.ObjectId, ref: "Rider" },
    },
  },
  { timestamps: true }
);

export default mongoose.model("Order", orderSchema);
