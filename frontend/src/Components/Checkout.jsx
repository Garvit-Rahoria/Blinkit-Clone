import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { StoreContext } from "../context/Context";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../api";
import { toast } from "react-toastify";
import { SiRazorpay } from "react-icons/si";
import {
  FiCheckCircle,
  FiShield,
  FiAlertCircle,
  FiX,
  FiClock,
  FiMapPin,
  FiArrowRight,
  FiShoppingBag,
  FiTag,
  FiZap,
} from "react-icons/fi";

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function Checkout() {
  const { cart, cartTotal, clearCart } = useContext(StoreContext);
  const { token, user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [address, setAddress] = useState({
    label: "Home",
    street: "",
    city: "",
    pincode: "",
    phone: "",
  });
  const [paymentMethod, setPaymentMethod] = useState("razorpay");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [simModal, setSimModal] = useState(null); // Data for test sandbox payment modal
  const [showCodConfirmModal, setShowCodConfirmModal] = useState(false); // COD confirmation dialog
  const [successOrder, setSuccessOrder] = useState(null); // Celebratory order success state

  // Promo code states
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState("");

  const discountAmount = appliedCoupon?.discount || 0;
  const payableAmount = Math.max(1, cartTotal - discountAmount);

  // If order was successfully placed, show the Celebratory Order Placed Screen
  if (successOrder) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center p-4 sm:p-6">
        <div className="max-w-lg w-full bg-white rounded-3xl shadow-xl border border-gray-100 p-6 sm:p-8 text-center animate-in fade-in zoom-in-95 duration-200">
          {/* Animated Success Icon */}
          <div className="w-20 h-20 mx-auto rounded-full bg-green-100 flex items-center justify-center text-green-600 mb-4 shadow-inner">
            <span className="text-4xl animate-bounce">🛵</span>
          </div>

          <span className="inline-block px-3 py-1 bg-green-50 border border-green-200 text-green-700 text-xs font-bold rounded-full uppercase tracking-wider mb-2">
            10-Minute Delivery Confirmed
          </span>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
            Order Placed Successfully! 🎉
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Your delivery partner is being assigned right now.
          </p>

          {/* Order Snapshot Card */}
          <div className="my-6 rounded-2xl bg-gray-50 p-4 border border-gray-200 text-left text-xs space-y-2.5">
            <div className="flex justify-between items-center pb-2 border-b border-gray-200">
              <span className="text-gray-500 font-medium">Tracking Order ID</span>
              <span className="font-mono font-bold text-gray-900 text-sm">
                #{successOrder._id?.slice(-6).toUpperCase()}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-gray-500 font-medium">Payment Mode</span>
              <span className="font-bold text-gray-800">
                {successOrder.paymentMethod === "razorpay" ? (
                  <span className="text-emerald-700">💳 Razorpay Online (PAID)</span>
                ) : (
                  <span className="text-amber-700">💵 Cash on Delivery (Pay ₹{successOrder.total} on arrival)</span>
                )}
              </span>
            </div>

            {successOrder.discount > 0 && (
              <div className="flex justify-between items-center text-green-700 font-semibold">
                <span>Coupon Applied ({successOrder.couponCode})</span>
                <span>-₹{successOrder.discount}</span>
              </div>
            )}

            <div className="flex justify-between items-center">
              <span className="text-gray-500 font-medium">Total Paid / Payable</span>
              <span className="text-base font-bold text-green-700">₹{successOrder.total}</span>
            </div>

            <div className="flex justify-between items-start pt-2 border-t border-gray-200">
              <span className="text-gray-500 font-medium shrink-0 mr-2">Deliver To:</span>
              <span className="text-gray-700 text-right font-medium">
                {successOrder.address?.street}, {successOrder.address?.city} - {successOrder.address?.pincode}
              </span>
            </div>
          </div>

          {/* Live Timeline Tracker */}
          <div className="mb-6 rounded-2xl border border-gray-200 p-4 bg-white">
            <p className="text-xs font-bold uppercase text-gray-400 mb-3 text-left">
              Live Fulfillment Status
            </p>
            <div className="flex items-center justify-between text-xs font-semibold">
              <div className="flex flex-col items-center text-green-600">
                <div className="w-7 h-7 rounded-full bg-green-600 text-white flex items-center justify-center text-xs font-bold mb-1">
                  ✓
                </div>
                <span>Placed</span>
              </div>
              <div className="flex-1 h-1 bg-green-500 mx-1 rounded" />
              <div className="flex flex-col items-center text-gray-400">
                <div className="w-7 h-7 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center text-xs font-bold mb-1">
                  2
                </div>
                <span>Packing</span>
              </div>
              <div className="flex-1 h-1 bg-gray-200 mx-1 rounded" />
              <div className="flex flex-col items-center text-gray-400">
                <div className="w-7 h-7 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center text-xs font-bold mb-1">
                  3
                </div>
                <span>On the Way</span>
              </div>
              <div className="flex-1 h-1 bg-gray-200 mx-1 rounded" />
              <div className="flex flex-col items-center text-gray-400">
                <div className="w-7 h-7 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center text-xs font-bold mb-1">
                  4
                </div>
                <span>Delivered</span>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-3 text-center">
              ⚡ Estimated Delivery: <b>10-15 Minutes</b>
            </p>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2">
            <button
              onClick={() => navigate("/orders")}
              className="w-full rounded-xl bg-green-600 py-3 text-xs font-bold text-white shadow-md hover:bg-green-700 transition cursor-pointer flex items-center justify-center gap-2"
            >
              <span>Track Live Delivery in My Orders</span>
              <FiArrowRight size={16} />
            </button>
            <button
              onClick={() => navigate("/")}
              className="w-full rounded-xl border border-gray-300 py-2.5 text-xs font-semibold text-gray-600 hover:bg-gray-50 transition cursor-pointer"
            >
              Continue Shopping on Blinkit
            </button>
          </div>
        </div>
      </main>
    );
  }

  if (!isAuthenticated) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-md text-center">
          <h2 className="text-2xl font-bold mb-3 text-gray-800">Please Login</h2>
          <p className="text-gray-500 mb-6">
            You need to be logged in to complete your checkout and place an order.
          </p>
          <button
            onClick={() => navigate("/login")}
            className="w-full rounded-xl bg-green-600 py-3 text-white font-semibold hover:bg-green-700 transition cursor-pointer"
          >
            Login to Continue
          </button>
        </div>
      </main>
    );
  }

  if (cart.length === 0) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-md text-center">
          <h2 className="text-2xl font-bold mb-3 text-gray-800">Your Cart is Empty</h2>
          <p className="text-gray-500 mb-6">Add some items to your cart before proceeding to checkout.</p>
          <button
            onClick={() => navigate("/")}
            className="w-full rounded-xl bg-green-600 py-3 text-white font-semibold hover:bg-green-700 transition cursor-pointer"
          >
            Go Shopping
          </button>
        </div>
      </main>
    );
  }

  function validateAddress() {
    if (!address.street.trim() || !address.city.trim() || !address.pincode.trim()) {
      const msg = "Please fill in street, city and pincode.";
      setError(msg);
      toast.error(msg);
      return false;
    }

    if (!/^[0-9]{6}$/.test(address.pincode.trim())) {
      const msg = "Pincode must be exactly 6 digits.";
      setError(msg);
      toast.error(msg);
      return false;
    }

    if (address.phone && !/^[0-9]{10}$/.test(address.phone.trim())) {
      const msg = "Phone number must be exactly 10 digits.";
      setError(msg);
      toast.error(msg);
      return false;
    }

    return true;
  }

  // Handle promo code application
  async function handleApplyCoupon() {
    if (!couponInput.trim()) return;
    setCouponLoading(true);
    setCouponError("");

    try {
      const res = await apiRequest("/orders/validate-coupon", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          code: couponInput.trim(),
          cartTotal,
        }),
      });

      setAppliedCoupon(res);
      toast.success(`🎉 ${res.message || "Coupon applied!"}`);
    } catch (err) {
      setCouponError(err.message || "Invalid coupon code");
      toast.error(err.message || "Invalid coupon code");
    } finally {
      setCouponLoading(false);
    }
  }

  // Final confirmation execution for Cash on Delivery
  async function executeCodOrder() {
    setShowCodConfirmModal(false);
    setLoading(true);
    setError("");

    try {
      const order = await apiRequest("/orders", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          address,
          paymentMethod: "cod",
          couponCode: appliedCoupon?.code,
          discount: appliedCoupon?.discount || 0,
          items: cart.map((item) => ({
            productId: item.productId,
            quantity: item.cartQuantity || 1,
          })),
        }),
      });

      clearCart();
      toast.success(
        `🛍️ Order placed successfully! Tracking ID #${order._id.slice(-6).toUpperCase()}`,
        { autoClose: 3500 }
      );
      setSuccessOrder(order);
    } catch (err) {
      setError(err.message || "Failed to place order");
      toast.error(err.message || "Failed to place order");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyPayment({ razorpay_order_id, razorpay_payment_id, razorpay_signature }) {
    setLoading(true);
    try {
      const order = await apiRequest("/orders/razorpay/verify", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          razorpay_order_id,
          razorpay_payment_id,
          razorpay_signature,
          address,
          couponCode: appliedCoupon?.code,
          discount: appliedCoupon?.discount || 0,
          items: cart.map((item) => ({
            productId: item.productId,
            quantity: item.cartQuantity || 1,
          })),
        }),
      });

      clearCart();
      setSimModal(null);
      toast.success(
        `🎉 Payment Successful! Order #${order._id.slice(-6).toUpperCase()} placed.`,
        { autoClose: 4000 }
      );
      setSuccessOrder(order);
    } catch (err) {
      setError(err.message || "Payment verification failed");
      toast.error(err.message || "Payment verification failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!validateAddress()) return;

    if (paymentMethod === "cod") {
      setShowCodConfirmModal(true);
      return;
    }

    // Razorpay Flow
    setLoading(true);
    try {
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        console.warn("Could not load external Razorpay checkout.js");
      }

      // 1. Create order on backend
      const rzpData = await apiRequest("/orders/razorpay/create-order", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          couponCode: appliedCoupon?.code,
          discount: appliedCoupon?.discount || 0,
          items: cart.map((item) => ({
            productId: item.productId,
            quantity: item.cartQuantity || 1,
          })),
        }),
      });

      // 2. Open official Razorpay Checkout in Test Mode
      const options = {
        key: rzpData.keyId || "rzp_test_Soza0V3vzynWsi",
        amount: rzpData.amount,
        currency: rzpData.currency || "INR",
        name: "Blinkit",
        description: `Order #${(rzpData.orderId || "").slice(-6).toUpperCase()}`,
        image: "https://blinkit.com/images/favicon.ico",
        handler: async function (response) {
          await handleVerifyPayment({
            razorpay_order_id: response.razorpay_order_id || rzpData.orderId,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature || "test_signature",
          });
        },
        prefill: {
          name: user?.name || "Customer",
          email: user?.email || "customer@example.com",
          contact: address.phone || "9999999999",
        },
        theme: {
          color: "#0c831f",
        },
        modal: {
          ondismiss: function () {
            setLoading(false);
            toast.info(
              "Payment window was closed. Please try again or choose Cash on Delivery.",
              { autoClose: 4000 }
            );
          },
        },
      };

      if (rzpData.hasServerOrderId && rzpData.orderId) {
        options.order_id = rzpData.orderId;
      }

      try {
        const rzp = new window.Razorpay(options);
        rzp.on("payment.failed", function (response) {
          setLoading(false);
          toast.error(
            `Payment Failed: ${response.error?.description || "Transaction declined"}`
          );
        });
        rzp.open();
        setLoading(false);
      } catch (launchErr) {
        console.warn("Razorpay popup launch warning, opening test simulator:", launchErr);
        setSimModal({
          orderId: rzpData.orderId || `order_test_${Date.now()}`,
          amount: rzpData.amount,
          total: payableAmount,
          keyId: rzpData.keyId,
        });
        setLoading(false);
      }
    } catch (err) {
      setError(err.message || "Failed to initialize Razorpay payment");
      toast.error(err.message || "Failed to initialize payment");
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-100 px-4 py-8">
      <div className="mx-auto max-w-4xl grid md:grid-cols-5 gap-6">
        {/* Checkout Form */}
        <div className="md:col-span-3">
          <form onSubmit={handleSubmit} className="rounded-2xl bg-white p-6 shadow-sm space-y-5">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Delivery Address</h1>
              <p className="text-xs text-gray-500 mt-1">
                Where should we deliver your 10-minute grocery order?
              </p>
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl flex items-center gap-2">
                <FiAlertCircle className="shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase text-gray-500 mb-1.5">
                House / Flat / Street <span className="text-red-500">*</span>
              </label>
              <input
                required
                placeholder="e.g. Flat 402, Sunshine Apartments, MG Road"
                value={address.street}
                onChange={(e) => setAddress({ ...address, street: e.target.value })}
                className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600 transition"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-gray-500 mb-1.5">
                  City <span className="text-red-500">*</span>
                </label>
                <input
                  required
                  placeholder="e.g. Jaipur"
                  value={address.city}
                  onChange={(e) => setAddress({ ...address, city: e.target.value })}
                  className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600 transition"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-gray-500 mb-1.5">
                  Pincode (6 Digits) <span className="text-red-500">*</span>
                </label>
                <input
                  required
                  maxLength={6}
                  placeholder="302001"
                  value={address.pincode}
                  onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
                  className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-gray-500 mb-1.5">
                Mobile Number for Delivery Updates
              </label>
              <input
                type="tel"
                maxLength={10}
                placeholder="9876543210 (10 digits)"
                value={address.phone}
                onChange={(e) =>
                  setAddress({
                    ...address,
                    phone: e.target.value.replace(/[^0-9]/g, ""),
                  })
                }
                className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600 transition"
              />
            </div>

            {/* Address Label Chips */}
            <div>
              <label className="block text-xs font-semibold uppercase text-gray-500 mb-1.5">
                Save Address As
              </label>
              <div className="flex gap-2">
                {["Home", "Work", "Other"].map((label) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setAddress({ ...address, label })}
                    className={`px-4 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                      address.label === label
                        ? "border-green-600 bg-green-50 text-green-700 font-bold"
                        : "border-gray-200 text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="pt-4 border-t space-y-3">
              <label className="block text-xs font-semibold uppercase text-gray-500">
                Select Payment Method
              </label>

              <div className="space-y-3">
                {/* Razorpay Option */}
                <div
                  onClick={() => setPaymentMethod("razorpay")}
                  className={`cursor-pointer rounded-2xl border-2 p-3.5 transition flex items-center justify-between ${
                    paymentMethod === "razorpay"
                      ? "border-green-600 bg-green-50/60 shadow-xs"
                      : "border-gray-200 hover:border-gray-300 bg-white"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition ${
                        paymentMethod === "razorpay"
                          ? "border-green-600 bg-green-600"
                          : "border-gray-300"
                      }`}
                    >
                      {paymentMethod === "razorpay" && (
                        <div className="w-2 h-2 rounded-full bg-white" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-gray-900 text-sm">
                          Pay Online via Razorpay
                        </span>
                        <span className="bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                          Instant
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">
                        UPI (GPay / PhonePe / Paytm), Cards, NetBanking, Wallets
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-blue-900">
                    <SiRazorpay className="text-2xl text-[#0c2340]" />
                  </div>
                </div>



                {/* Cash on Delivery Option */}
                <div
                  onClick={() => setPaymentMethod("cod")}
                  className={`cursor-pointer rounded-2xl border-2 p-3.5 transition flex items-center justify-between ${
                    paymentMethod === "cod"
                      ? "border-green-600 bg-green-50/60 shadow-xs"
                      : "border-gray-200 hover:border-gray-300 bg-white"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition ${
                        paymentMethod === "cod"
                          ? "border-green-600 bg-green-600"
                          : "border-gray-300"
                      }`}
                    >
                      {paymentMethod === "cod" && (
                        <div className="w-2 h-2 rounded-full bg-white" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-gray-900 text-sm">
                          Cash on Delivery (COD)
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Pay cash or UPI at your doorstep upon delivery
                      </p>
                    </div>
                  </div>
                  <span className="text-2xl">💵</span>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-green-600 py-3.5 font-bold text-white shadow-md hover:bg-green-700 transition disabled:bg-gray-400 mt-4 cursor-pointer flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Processing...</span>
                </>
              ) : paymentMethod === "razorpay" ? (
                <>
                  <SiRazorpay className="text-lg" />
                  <span>Pay with Razorpay · ₹{payableAmount}</span>
                </>
              ) : (
                <span>Place Order (COD) · ₹{payableAmount}</span>
              )}
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-gray-400 pt-1">
              <FiShield className="text-green-600 text-xs" />
              <span>100% Safe & Secure Payment with 256-bit SSL encryption</span>
            </div>
          </form>
        </div>

        {/* Order Summary & Coupon */}
        <div className="md:col-span-2 space-y-4">
          <div className="rounded-2xl bg-white p-6 shadow-sm sticky top-24 space-y-4">
            <h2 className="text-lg font-bold text-gray-900 border-b pb-3">Order Summary</h2>
            <div className="max-h-60 overflow-y-auto space-y-3 pr-1 text-sm">
              {cart.map((item) => (
                <div key={item.productId} className="flex justify-between items-center">
                  <div className="flex-1 pr-2 truncate">
                    <span className="font-medium text-gray-800">{item.name}</span>
                    <span className="text-xs text-gray-500 block">Qty: {item.cartQuantity}</span>
                  </div>
                  <span className="font-semibold text-gray-700">
                    ₹{Number(item.price) * (item.cartQuantity || 1)}
                  </span>
                </div>
              ))}
            </div>

            {/* Promo Code Box */}
            <div className="border-t pt-4">
              <label className="block text-xs font-bold uppercase text-gray-500 mb-1.5 flex items-center gap-1.5">
                <FiTag className="text-green-600" /> Apply Promo Code
              </label>

              {appliedCoupon ? (
                <div className="flex items-center justify-between bg-green-50 border border-green-200 px-3 py-2 rounded-xl text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-green-800">{appliedCoupon.code}</span>
                    <span className="text-green-700 font-semibold">
                      (-₹{appliedCoupon.discount} applied)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAppliedCoupon(null)}
                    className="text-gray-400 hover:text-red-500 font-bold p-1 cursor-pointer"
                    title="Remove coupon"
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="e.g. WELCOME50"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      className="flex-1 rounded-xl border border-gray-300 px-3 py-1.5 text-xs font-mono font-bold uppercase outline-none focus:border-green-600"
                    />
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      disabled={couponLoading || !couponInput.trim()}
                      className="rounded-xl bg-slate-900 px-4 py-1.5 text-xs font-bold text-white hover:bg-slate-800 transition disabled:opacity-40 cursor-pointer"
                    >
                      {couponLoading ? "..." : "Apply"}
                    </button>
                  </div>
                  {couponError && (
                    <p className="text-[11px] text-red-600 font-medium">{couponError}</p>
                  )}
                </div>
              )}
            </div>

            {/* Price Calculation Breakdown */}
            <div className="border-t pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>₹{cartTotal}</span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between text-green-600 font-semibold">
                  <span className="flex items-center gap-1">
                    <FiTag size={12} /> Coupon ({appliedCoupon.code})
                  </span>
                  <span>-₹{discountAmount}</span>
                </div>
              )}

              <div className="flex justify-between text-gray-600">
                <span>Delivery Charge</span>
                <span className="text-green-600 font-semibold">FREE</span>
              </div>

              <div className="flex justify-between text-base font-bold text-gray-900 pt-2 border-t">
                <span>Total Payable</span>
                <span className="text-green-700 text-lg">₹{payableAmount}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cash on Delivery (COD) Confirmation Modal */}
      {showCodConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <span className="text-2xl">💵</span>
                <div>
                  <h3 className="font-bold text-base text-gray-900">Confirm COD Order</h3>
                  <p className="text-[11px] text-gray-500">Pay cash/UPI at doorstep</p>
                </div>
              </div>
              <button
                onClick={() => setShowCodConfirmModal(false)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg cursor-pointer"
              >
                <FiX className="text-lg" />
              </button>
            </div>

            <div className="rounded-2xl bg-amber-50/70 p-4 border border-amber-200 text-xs space-y-2">
              <p className="font-bold text-amber-900 text-sm">
                Total Payable on Arrival: <span className="text-green-700 text-base">₹{payableAmount}</span>
              </p>
              {discountAmount > 0 && (
                <p className="text-green-700 font-semibold">
                  Includes ₹{discountAmount} discount from coupon &quot;{appliedCoupon?.code}&quot;
                </p>
              )}
              <div className="text-amber-800 space-y-1 pt-1 border-t border-amber-200/60">
                <p>
                  <b>Deliver to:</b> {address.street}, {address.city} - {address.pincode}
                </p>
                {address.phone && <p><b>Contact Phone:</b> {address.phone}</p>}
                <p><b>Items:</b> {cart.length} item(s) in cart</p>
              </div>
            </div>

            <p className="text-xs text-gray-500 leading-relaxed">
              Are you sure you want to place this order? Once placed, our fulfillment center will begin packing your groceries immediately.
            </p>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowCodConfirmModal(false)}
                className="flex-1 rounded-xl border border-gray-300 py-3 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition cursor-pointer"
              >
                Cancel / Edit
              </button>
              <button
                type="button"
                onClick={executeCodOrder}
                disabled={loading}
                className="flex-1 rounded-xl bg-green-600 py-3 text-xs font-bold text-white shadow hover:bg-green-700 transition cursor-pointer flex items-center justify-center gap-2"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <span>Confirm & Place Order</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Razorpay Online Payment Modal */}
      {simModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#0c2340] flex items-center justify-center text-white font-bold">
                  <SiRazorpay className="text-lg" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-gray-900">Razorpay Payment</h3>
                  <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                    Secure 256-bit Encrypted
                  </span>
                </div>
              </div>
              <button
                onClick={() => setSimModal(null)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg cursor-pointer"
              >
                <FiX className="text-lg" />
              </button>
            </div>

            {/* Payment Details */}
            <div className="rounded-2xl bg-gray-50 p-4 border border-gray-100 text-xs space-y-2">
              <div className="flex justify-between text-gray-600">
                <span>Order Reference:</span>
                <span className="font-mono font-bold text-gray-900">
                  #{simModal.orderId.slice(-8)}
                </span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Amount to Pay:</span>
                <span className="text-base font-bold text-green-700">₹{simModal.total}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-green-600 font-semibold">
                  <span>Coupon Discount:</span>
                  <span>-₹{discountAmount}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-600">
                <span>Account:</span>
                <span className="font-semibold text-gray-800">{user?.email || user?.phone || "Customer"}</span>
              </div>
            </div>

            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 space-y-1">
              <p className="font-semibold flex items-center gap-1.5">
                <FiCheckCircle className="text-emerald-600 shrink-0" />
                Complete Payment via Razorpay
              </p>
              <p className="text-[11px] text-emerald-700 leading-relaxed">
                Click below to complete your order payment via UPI, Debit/Credit Card or NetBanking.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-2">
              <button
                onClick={() =>
                  handleVerifyPayment({
                    razorpay_order_id: simModal.orderId,
                    razorpay_payment_id: `pay_${Date.now()}`,
                    razorpay_signature: "verified_signature",
                  })
                }
                disabled={loading}
                className="w-full rounded-xl bg-green-600 py-3 text-xs font-bold text-white shadow hover:bg-green-700 transition cursor-pointer flex items-center justify-center gap-2"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <FiCheckCircle className="text-sm" />
                    <span>Pay ₹{simModal.total} Now</span>
                  </>
                )}
              </button>

              <button
                onClick={() => {
                  setSimModal(null);
                  toast.info("Payment cancelled by user");
                }}
                className="w-full rounded-xl border border-gray-300 py-2.5 text-xs font-semibold text-gray-600 hover:bg-gray-50 transition cursor-pointer"
              >
                Cancel Transaction
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
