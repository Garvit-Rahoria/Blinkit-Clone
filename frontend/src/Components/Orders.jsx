import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../api";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-toastify";
import { FiRefreshCw, FiShoppingBag, FiCheckCircle, FiPhone, FiTag } from "react-icons/fi";

const ORDER_STEPS = ["Placed", "Confirmed", "Preparing", "Out for Delivery", "Delivered"];

export default function Orders() {
  const navigate = useNavigate();
  const { token, isAuthenticated } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  async function fetchOrders(showSpinner = true) {
    if (showSpinner) setLoading(true);
    else setRefreshing(true);
    setError("");

    try {
      const activeToken = token || localStorage.getItem("blinkitToken");
      if (!activeToken) {
        navigate("/login");
        return;
      }
      const data = await apiRequest("/orders/my", {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      setOrders(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e.message || "Failed to load orders");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    fetchOrders(true);
  }, [navigate, token]);

  async function handleCancel(orderId) {
    if (!window.confirm("Are you sure you want to cancel this order?")) return;
    setCancellingId(orderId);
    try {
      const activeToken = token || localStorage.getItem("blinkitToken");
      const updated = await apiRequest(`/orders/${orderId}/cancel`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? { ...o, status: updated.status } : o))
      );
      toast.success(`Order #${orderId.slice(-6).toUpperCase()} cancelled successfully`);
    } catch (err) {
      toast.error(err.message || "Could not cancel order");
    } finally {
      setCancellingId(null);
    }
  }

  const statusColors = {
    Placed: "bg-blue-100 text-blue-800 border-blue-200",
    Confirmed: "bg-indigo-100 text-indigo-800 border-indigo-200",
    Preparing: "bg-yellow-100 text-yellow-800 border-yellow-200",
    "Out for Delivery": "bg-purple-100 text-purple-800 border-purple-200",
    Delivered: "bg-green-100 text-green-800 border-green-200",
    Cancelled: "bg-red-100 text-red-800 border-red-200",
  };

  const statusDescriptions = {
    Placed: "Order received. Waiting for store confirmation.",
    Confirmed: "Order confirmed by store. Assigned to packing station.",
    Preparing: "Store partner is packing your items in the bag.",
    "Out for Delivery": "Rider has picked up your order and is heading to you 🚴",
    Delivered: "Order delivered successfully! Enjoy your groceries 🎉",
    Cancelled: "This order was cancelled.",
  };

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">My Orders</h1>
            <p className="text-sm text-gray-500 mt-0.5">Live tracking for all your 10-minute grocery deliveries</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => fetchOrders(false)}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 rounded-xl border border-gray-300 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 shadow-xs hover:border-gray-400 cursor-pointer disabled:opacity-50"
            >
              <FiRefreshCw className={refreshing ? "animate-spin" : ""} size={13} />
              <span>{refreshing ? "Updating..." : "Refresh Status"}</span>
            </button>
            <button
              onClick={() => navigate("/")}
              className="rounded-xl border border-green-600 bg-green-50 px-4 py-2 text-xs font-bold text-green-700 shadow-xs hover:bg-green-100 cursor-pointer"
            >
              Shop More
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-xl bg-red-50 p-4 text-sm text-red-700 border border-red-200">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-16">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-green-600 border-r-transparent"></div>
            <p className="mt-3 text-sm text-gray-500 font-medium">Loading your orders...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center shadow-xs">
            <p className="text-5xl mb-3">📦</p>
            <h3 className="text-lg font-bold text-gray-800">No orders yet</h3>
            <p className="text-sm text-gray-500 mt-1 mb-6">
              You haven&apos;t placed any orders with us yet. Start shopping now!
            </p>
            <button
              onClick={() => navigate("/")}
              className="rounded-xl bg-green-600 px-6 py-2.5 font-semibold text-white shadow hover:bg-green-700 cursor-pointer"
            >
              Start Shopping
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {orders.map((order) => {
              const isCancelled = order.status === "Cancelled";
              const canCancel = ["Placed", "Confirmed"].includes(order.status);
              const stepIdx = ORDER_STEPS.indexOf(order.status);

              return (
                <article
                  key={order._id}
                  className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs transition hover:shadow-sm space-y-4"
                >
                  {/* Top Bar: Order ID, Date & Badge */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-gray-900 text-base font-mono">
                          #{order._id.slice(-6).toUpperCase()}
                        </span>
                        <span className="text-xs text-gray-400 font-mono">
                          • {order.items?.length || 0} items
                        </span>
                        {order.couponCode && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-green-100 text-green-800 px-2 py-0.5 rounded-full font-mono">
                            <FiTag size={10} /> {order.couponCode}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Placed on {new Date(order.createdAt).toLocaleString("en-IN", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </p>
                    </div>

                    <span
                      className={`text-xs font-bold px-3 py-1 rounded-full border ${
                        statusColors[order.status] || "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>

                  {/* Visual Live Order Progress Tracker */}
                  {!isCancelled ? (
                    <div className="bg-gray-50/80 rounded-xl p-3 border border-gray-100 space-y-3">
                      <div className="flex items-center justify-between relative px-2">
                        {ORDER_STEPS.map((step, idx) => {
                          const isDone = idx <= stepIdx;
                          const isCurrent = idx === stepIdx;

                          return (
                            <div key={step} className="flex flex-col items-center z-10">
                              <div
                                className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold transition ${
                                  isDone
                                    ? "bg-green-600 text-white shadow-xs"
                                    : "bg-gray-200 text-gray-500"
                                } ${isCurrent ? "ring-4 ring-green-100" : ""}`}
                              >
                                {isDone ? "✓" : idx + 1}
                              </div>
                              <span
                                className={`text-[10px] mt-1 font-semibold hidden sm:inline ${
                                  isCurrent
                                    ? "text-green-700 font-bold"
                                    : isDone
                                    ? "text-gray-700"
                                    : "text-gray-400"
                                }`}
                              >
                                {step}
                              </span>
                            </div>
                          );
                        })}
                        {/* Connecting Line */}
                        <div className="absolute top-3 left-4 right-4 h-0.5 bg-gray-200 -z-0">
                          <div
                            className="h-full bg-green-600 transition-all duration-300"
                            style={{
                              width: `${(Math.max(0, stepIdx) / (ORDER_STEPS.length - 1)) * 100}%`,
                            }}
                          />
                        </div>
                      </div>
                      <p className="text-[11px] text-gray-600 text-center">
                        <span className="font-semibold text-green-700">Status Update:</span>{" "}
                        {statusDescriptions[order.status] || "Order is in progress."}
                      </p>
                    </div>
                  ) : (
                    <div className="bg-red-50 text-red-700 text-xs p-2.5 rounded-xl border border-red-200 font-medium">
                      ❌ This order was cancelled.
                    </div>
                  )}

                  {/* Assigned Delivery Partner Card */}
                  {order.assignedRider?.name && !isCancelled && (
                    <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-3 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xl shadow-xs">
                          🛵
                        </div>
                        <div>
                          <p className="text-xs font-bold text-emerald-950">
                            Delivery Partner: {order.assignedRider.name}
                          </p>
                          <p className="text-[11px] text-emerald-700 font-mono">
                            Vehicle: {order.assignedRider.vehicleNumber || "Quick Delivery Partner"}
                          </p>
                        </div>
                      </div>
                      <a
                        href={`tel:${order.assignedRider.phone}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-emerald-300 text-emerald-800 text-xs font-bold hover:bg-emerald-100 transition shadow-xs"
                      >
                        <FiPhone size={12} />
                        <span>Call ({order.assignedRider.phone})</span>
                      </a>
                    </div>
                  )}

                  {/* Order Items List */}
                  <div className="py-1 border-b pb-3 text-xs space-y-1.5">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center text-gray-700">
                        <span>
                          {item.name} <span className="text-gray-400 font-semibold">× {item.quantity}</span>
                        </span>
                        <span className="font-semibold text-gray-900">
                          ₹{item.price * item.quantity}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Footer: Address, Total Amount, Payment and Cancel Action */}
                  <div className="pt-1 flex flex-wrap items-center justify-between gap-3 text-sm">
                    <div>
                      {order.address && (
                        <p className="text-xs text-gray-500">
                          Deliver to: <span className="text-gray-700 font-medium">{order.address.street}, {order.address.city} - {order.address.pincode}</span>
                        </p>
                      )}
                      <div className="flex flex-wrap items-center gap-2 mt-1.5">
                        <span className="text-base font-bold text-gray-900">
                          Total: <span className="text-green-700">₹{order.total}</span>
                        </span>

                        {order.discount > 0 && (
                          <span className="text-xs text-green-700 font-semibold bg-green-50 px-2 py-0.5 rounded border border-green-200">
                            Saved ₹{order.discount}
                          </span>
                        )}

                        {order.paymentMethod === "razorpay" ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <span>💳 Razorpay</span>
                            <span className="text-emerald-600 font-extrabold">• PAID</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                            <span>💵 Cash on Delivery</span>
                          </span>
                        )}

                        {order.razorpayPaymentId && (
                          <span className="text-[10px] font-mono text-gray-400">
                            Txn: {order.razorpayPaymentId.slice(-10)}
                          </span>
                        )}
                      </div>
                    </div>

                    {canCancel && (
                      <button
                        onClick={() => handleCancel(order._id)}
                        disabled={cancellingId === order._id}
                        className="rounded-lg border border-red-300 bg-red-50 px-3.5 py-1.5 text-xs font-bold text-red-600 hover:bg-red-100 transition cursor-pointer disabled:opacity-50"
                      >
                        {cancellingId === order._id ? "Cancelling..." : "Cancel Order"}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
