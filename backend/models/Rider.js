import mongoose from "mongoose";

const riderSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    vehicleNumber: {
      type: String,
      default: "Bike",
      trim: true,
    },
    status: {
      type: String,
      enum: ["Available", "On Delivery", "Offline"],
      default: "Available",
    },
    completedDeliveries: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Rider", riderSchema);

