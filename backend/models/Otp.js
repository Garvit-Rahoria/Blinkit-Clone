import mongoose from "mongoose";

const otpSchema = new mongoose.Schema(
  {
    identifier: { type: String, required: true, index: true }, // 10-digit mobile number or email address
    code: { type: String, required: true },
    type: { type: String, enum: ["phone", "email"], default: "phone" },
    payload: { type: Object, default: null }, // Optional registration cache (name, password)
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);

// TTL index to automatically purge expired OTP records after 10 minutes
otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.model("Otp", otpSchema);

