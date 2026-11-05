import "dotenv/config";
import Razorpay from "razorpay";

const key_id = process.env.RAZORPAY_KEY_ID || "rzp_test_Soza0V3vzynWsi";
const key_secret = process.env.RAZORPAY_KEY_SECRET || "TRhBo30qlbxGYWLFzAHILUB1";

let razorpayInstance = null;

try {
  razorpayInstance = new Razorpay({
    key_id,
    key_secret,
  });
} catch (err) {
  console.warn("Razorpay instance initialization note:", err.message);
}

export { razorpayInstance, key_id, key_secret };

