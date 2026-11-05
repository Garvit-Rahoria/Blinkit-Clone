import React, { useState } from "react";
import {
  FiSearch,
  FiFilter,
  FiMapPin,
  FiCalendar,
  FiPackage,
  FiCreditCard,
  FiClock,
  FiCheckCircle,
  FiAlertCircle,
  FiTruck,
  FiTag,
  FiUserCheck,
} from "react-icons/fi";
import { toast } from "react-toastify";

const VALID_STATUSES = [
  "Placed",
  "Confirmed",
  "Preparing",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

export default function AdminOrders({
  orders = [],
  riders = [],
  onUpdateStatus,
  onAssignRider,
  searchQuery = "",
}) {
  const [selectedFilter, setSelectedFilter] = useState("All");
  const [paymentFilter, setPaymentFilter] = useState("All"); // "All", "cod", "razorpay"
  const [sortBy, setSortBy] = useState("newest"); // "newest", "oldest", "amount-high", "amount-low"
  const [localSearch, setLocalSearch] = useState("");
  const [selectedOrderModal, setSelectedOrderModal] = useState(null);
  const [assigningRiderId, setAssigningRiderId] = useState({});

  const query = (localSearch || searchQuery).toLowerCase().trim();

  const filteredOrders = orders
    .filter((order) => {
      // 1. Filter by status tab
      if (selectedFilter !== "All" && order.status !== selectedFilter) {
        return false;
      }

      // 2. Filter by payment method
      if (paymentFilter !== "All" && (order.paymentMethod || "cod") !== paymentFilter) {
        return false;
      }

      // 3. Filter by search query
      if (query) {
        const idMatch = order._id?.toLowerCase().includes(query);
        const nameMatch = order.user?.name?.toLowerCase().includes(query);
        const emailMatch = order.user?.email?.toLowerCase().includes(query);
        const cityMatch = order.address?.city?.toLowerCase().includes(query);
        const phoneMatch = order.address?.phone?.includes(query);
        const riderMatch = order.assignedRider?.name?.toLowerCase().includes(query);
        return idMatch || nameMatch || emailMatch || cityMatch || phoneMatch || riderMatch;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === "oldest") return new Date(a.createdAt) - new Date(b.createdAt);
      if (sortBy === "amount-high") return (b.total || 0) - (a.total || 0);
      if (sortBy === "amount-low") return (a.total || 0) - (b.total || 0);
      return new Date(b.createdAt) - new Date(a.createdAt); // newest first default
    });

  const totalFilteredRevenue = filteredOrders
    .filter((o) => o.status !== "Cancelled")
    .reduce((sum, o) => sum + (o.total || 0), 0);

  const statusBadge = {
    Placed: "bg-blue-50 text-blue-700 border-blue-200",
    Confirmed: "bg-indigo-50 text-indigo-700 border-indigo-200",
    Preparing: "bg-yellow-50 text-yellow-700 border-yellow-200",
    "Out for Delivery": "bg-purple-50 text-purple-700 border-purple-200",
    Delivered: "bg-green-50 text-green-700 border-green-200",
    Cancelled: "bg-red-50 text-red-700 border-red-200",
  };

  const isFiltered =
    selectedFilter !== "All" || paymentFilter !== "All" || sortBy !== "newest" || Boolean(query);

  async function handleAssignRiderSubmit(orderId, riderId) {
    if (!riderId) {
      toast.error("Please select a delivery partner");
      return;
    }
    if (onAssignRider) {
      await onAssignRider(orderId, riderId);
      if (selectedOrderModal && selectedOrderModal._id === orderId) {
        const assignedRider = riders.find((r) => r._id === riderId);
        setSelectedOrderModal((prev) => ({
          ...prev,
          assignedRider: assignedRider
            ? {
                name: assignedRider.name,
                phone: assignedRider.phone,
                vehicleNumber: assignedRider.vehicleNumber,
                riderId: assignedRider._id,
              }
            : prev.assignedRider,
          status: ["Placed", "Confirmed"].includes(prev.status) ? "Preparing" : prev.status,
        }));
      }
    }
  }

  return (
    <div className="space-y-5">
      {/* 1. Status Filter Tabs */}
      <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FiPackage className="text-gray-500" />
            <span className="text-xs font-bold uppercase tracking-wider text-gray-600">
              Filter by Order Status
            </span>
          </div>
          <span className="text-xs text-gray-500 font-medium">
            Filtered Revenue: <b className="text-green-700">₹{totalFilteredRevenue.toLocaleString("en-IN")}</b>
          </span>
        </div>

        <div className="flex flex-wrap gap-2 overflow-x-auto pb-1">
          {["All", ...VALID_STATUSES].map((status) => {
            const count =
              status === "All"
                ? orders.length
                : orders.filter((o) => o.status === status).length;
            const isSelected = selectedFilter === status;
            return (
              <button
                key={status}
                onClick={() => setSelectedFilter(status)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                  isSelected
                    ? "bg-slate-900 text-white shadow-xs"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                <span>{status}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    isSelected ? "bg-white/20 text-white" : "bg-gray-200 text-gray-700"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Secondary Filter & Search Bar */}
      <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[280px]">
          {/* Search box */}
          <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 focus-within:border-green-600 focus-within:bg-white transition flex-1 min-w-[200px]">
            <FiSearch className="text-gray-400 text-sm mr-2 shrink-0" />
            <input
              type="text"
              placeholder="Search by Order ID, customer, phone, rider..."
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              className="w-full bg-transparent text-xs text-gray-800 outline-none"
            />
          </div>

          {/* Payment Method Filter */}
          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            className="rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-xs font-semibold text-gray-700 outline-none focus:border-green-600 cursor-pointer"
          >
            <option value="All">All Payment Methods</option>
            <option value="cod">Cash on Delivery (COD)</option>
            <option value="razorpay">Online (Razorpay)</option>
          </select>

          {/* Sort By Filter */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-xs font-semibold text-gray-700 outline-none focus:border-green-600 cursor-pointer"
          >
            <option value="newest">Sort by: Newest First</option>
            <option value="oldest">Sort by: Oldest First</option>
            <option value="amount-high">Amount: High to Low</option>
            <option value="amount-low">Amount: Low to High</option>
          </select>

          {/* Reset Filters */}
          {isFiltered && (
            <button
              onClick={() => {
                setSelectedFilter("All");
                setPaymentFilter("All");
                setSortBy("newest");
                setLocalSearch("");
              }}
              className="text-xs font-semibold text-red-600 hover:underline cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>

        <span className="text-xs text-gray-400 font-medium">
          Showing {filteredOrders.length} of {orders.length} orders
        </span>
      </div>

      {/* 3. Orders Table */}
      <div className="rounded-2xl border border-gray-200 bg-white shadow-xs overflow-hidden">
        {filteredOrders.length === 0 ? (
          <div className="p-12 text-center text-gray-400">
            <p className="text-4xl mb-2">📦</p>
            <p className="text-sm font-semibold text-gray-600">No orders match your filter</p>
            <p className="text-xs text-gray-400 mt-1">
              Try resetting the status, payment method or search term.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50/75 border-b border-gray-200 text-gray-500 font-bold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3.5 px-4">Order ID & Date</th>
                  <th className="py-3.5 px-4">Customer</th>
                  <th className="py-3.5 px-4">Delivery Partner</th>
                  <th className="py-3.5 px-4">Items Ordered</th>
                  <th className="py-3.5 px-4">Total & Payment</th>
                  <th className="py-3.5 px-4">Live Status</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredOrders.map((order) => {
                  const isClosed = ["Delivered", "Cancelled"].includes(order.status);

                  return (
                    <tr key={order._id} className="hover:bg-gray-50/60 transition">
                      {/* Order ID */}
                      <td className="py-3.5 px-4 align-top">
                        <span className="font-bold text-gray-900 block font-mono">
                          #{order._id.slice(-6).toUpperCase()}
                        </span>
                        <span className="text-[10px] text-gray-400 block mt-0.5">
                          {new Date(order.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                        {order.couponCode && (
                          <span className="inline-flex items-center gap-1 mt-1 text-[9px] font-bold bg-green-100 text-green-800 px-1.5 py-0.2 rounded font-mono">
                            <FiTag size={9} /> {order.couponCode}
                          </span>
                        )}
                      </td>

                      {/* Customer Info */}
                      <td className="py-3.5 px-4 align-top">
                        <span className="font-semibold text-gray-900 block">
                          {order.user?.name || "Customer"}
                        </span>
                        <span className="text-[10px] text-gray-500 block">
                          {order.user?.email || "No email"}
                        </span>
                        {order.address?.phone && (
                          <span className="text-[10px] text-gray-400 block">
                            📞 {order.address.phone}
                          </span>
                        )}
                      </td>

                      {/* Delivery Partner */}
                      <td className="py-3.5 px-4 align-top max-w-[200px]">
                        {order.assignedRider?.name ? (
                          <div className="bg-slate-50 border border-slate-200 rounded-xl p-2">
                            <div className="flex items-center gap-1.5 font-bold text-slate-800 text-[11px]">
                              <FiTruck className="text-green-600" size={13} />
                              <span>{order.assignedRider.name}</span>
                            </div>
                            <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                              📞 {order.assignedRider.phone}
                            </p>
                            {order.assignedRider.vehicleNumber && (
                              <p className="text-[9px] text-slate-400 font-mono">
                                {order.assignedRider.vehicleNumber}
                              </p>
                            )}
                          </div>
                        ) : isClosed ? (
                          <span className="text-slate-400 text-[11px] italic">Not assigned</span>
                        ) : (
                          <div className="flex items-center gap-1">
                            <select
                              value={assigningRiderId[order._id] || ""}
                              onChange={(e) =>
                                setAssigningRiderId({
                                  ...assigningRiderId,
                                  [order._id]: e.target.value,
                                })
                              }
                              className="text-[10px] bg-slate-50 border border-slate-200 rounded-lg px-1.5 py-1 text-slate-700 outline-none cursor-pointer max-w-[110px]"
                            >
                              <option value="">Select Rider</option>
                              {riders.map((r) => (
                                <option key={r._id} value={r._id}>
                                  {r.name} ({r.status})
                                </option>
                              ))}
                            </select>
                            <button
                              onClick={() =>
                                handleAssignRiderSubmit(order._id, assigningRiderId[order._id])
                              }
                              disabled={!assigningRiderId[order._id]}
                              className="px-2 py-1 rounded-lg bg-green-600 hover:bg-green-700 text-white font-bold text-[10px] disabled:opacity-30 cursor-pointer"
                            >
                              Assign
                            </button>
                          </div>
                        )}
                      </td>

                      {/* Items */}
                      <td className="py-3.5 px-4 align-top max-w-xs">
                        <div className="space-y-0.5">
                          {order.items?.map((item, idx) => (
                            <span key={idx} className="block text-gray-700 truncate">
                              • {item.name}{" "}
                              <span className="font-bold text-gray-900">×{item.quantity}</span>
                            </span>
                          ))}
                        </div>
                      </td>

                      {/* Total & Payment */}
                      <td className="py-3.5 px-4 align-top">
                        <span className="font-bold text-green-700 text-sm block">
                          ₹{order.total}
                        </span>
                        {order.discount > 0 && (
                          <span className="text-[10px] text-green-600 font-medium block">
                            Saved ₹{order.discount}
                          </span>
                        )}
                        {order.paymentMethod === "razorpay" ? (
                          <span className="inline-block mt-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 uppercase">
                            💳 Razorpay · {order.paymentStatus || "PAID"}
                          </span>
                        ) : (
                          <span className="inline-block mt-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 uppercase">
                            💵 COD
                          </span>
                        )}
                      </td>

                      {/* Status Select */}
                      <td className="py-3.5 px-4 align-top">
                        <select
                          value={order.status}
                          onChange={(e) => onUpdateStatus(order._id, e.target.value)}
                          className={`rounded-lg border px-2.5 py-1 text-xs font-bold outline-none cursor-pointer transition ${
                            statusBadge[order.status] || "bg-gray-100 text-gray-700 border-gray-300"
                          }`}
                        >
                          {VALID_STATUSES.map((status) => (
                            <option key={status} value={status} className="bg-white text-gray-900">
                              {status}
                            </option>
                          ))}
                        </select>
                      </td>

                      {/* Action */}
                      <td className="py-3.5 px-4 text-right align-top">
                        <button
                          onClick={() => setSelectedOrderModal(order)}
                          className="text-xs font-semibold text-green-700 hover:text-green-800 hover:underline cursor-pointer"
                        >
                          Details
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Order Details Modal */}
      {selectedOrderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg bg-white rounded-3xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="font-bold text-lg text-gray-900">
                  Order Details #{selectedOrderModal._id.slice(-6).toUpperCase()}
                </h3>
                <p className="text-xs text-gray-500">
                  Placed on {new Date(selectedOrderModal.createdAt).toLocaleString()}
                </p>
              </div>
              <button
                onClick={() => setSelectedOrderModal(null)}
                className="text-gray-400 hover:text-gray-600 font-bold p-1 rounded-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Customer & Address */}
            <div className="rounded-xl bg-gray-50 p-3.5 text-xs space-y-1.5 border border-gray-100">
              <p>
                <b>Customer:</b> {selectedOrderModal.user?.name} ({selectedOrderModal.user?.email})
              </p>
              {selectedOrderModal.address && (
                <p>
                  <b>Delivery Address:</b> {selectedOrderModal.address.street},{" "}
                  {selectedOrderModal.address.city} - {selectedOrderModal.address.pincode}
                </p>
              )}
              {selectedOrderModal.address?.phone && (
                <p>
                  <b>Phone:</b> {selectedOrderModal.address.phone}
                </p>
              )}
              <div className="flex items-center gap-2 pt-1 border-t border-gray-200 mt-1">
                <b>Status:</b>
                <select
                  value={selectedOrderModal.status}
                  onChange={(e) => {
                    const newStatus = e.target.value;
                    onUpdateStatus(selectedOrderModal._id, newStatus);
                    setSelectedOrderModal({ ...selectedOrderModal, status: newStatus });
                  }}
                  className={`rounded-lg border px-2 py-0.5 text-xs font-bold outline-none cursor-pointer ${
                    statusBadge[selectedOrderModal.status] || "bg-white"
                  }`}
                >
                  {VALID_STATUSES.map((s) => (
                    <option key={s} value={s} className="bg-white text-gray-900">
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div className="pt-1 border-t border-gray-200 mt-1">
                <p>
                  <b>Payment:</b>{" "}
                  <span className="font-semibold uppercase">
                    {selectedOrderModal.paymentMethod === "razorpay"
                      ? "💳 Online via Razorpay"
                      : "💵 Cash on Delivery (COD)"}
                  </span>{" "}
                  ({selectedOrderModal.paymentStatus === "paid" ? (
                    <span className="text-emerald-700 font-bold">PAID</span>
                  ) : (
                    <span className="text-amber-700 font-bold">PENDING</span>
                  )})
                </p>
                {selectedOrderModal.razorpayPaymentId && (
                  <p className="font-mono text-[11px] text-gray-500 mt-0.5">
                    <b>Razorpay Payment ID:</b> {selectedOrderModal.razorpayPaymentId}
                  </p>
                )}
              </div>
            </div>

            {/* Delivery Partner Assignment */}
            <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200 space-y-2 text-xs">
              <h4 className="font-bold uppercase tracking-wider text-slate-700 text-[11px] flex items-center gap-1.5">
                <FiTruck className="text-green-600" /> Delivery Fleet Partner
              </h4>

              {selectedOrderModal.assignedRider?.name ? (
                <div className="flex items-center justify-between bg-white p-2.5 rounded-lg border border-slate-200">
                  <div>
                    <p className="font-bold text-slate-900">{selectedOrderModal.assignedRider.name}</p>
                    <p className="text-[11px] text-slate-500 font-mono">
                      📞 {selectedOrderModal.assignedRider.phone}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      Vehicle: {selectedOrderModal.assignedRider.vehicleNumber || "Two Wheeler"}
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-green-100 text-green-700">
                    Assigned & En Route
                  </span>
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-slate-500 text-[11px]">No rider assigned yet to this order.</p>
                  <div className="flex items-center gap-2">
                    <select
                      value={assigningRiderId[selectedOrderModal._id] || ""}
                      onChange={(e) =>
                        setAssigningRiderId({
                          ...assigningRiderId,
                          [selectedOrderModal._id]: e.target.value,
                        })
                      }
                      className="flex-1 text-xs bg-white border border-slate-300 rounded-xl px-3 py-2 outline-none focus:border-green-600"
                    >
                      <option value="">-- Choose Available Rider --</option>
                      {riders.map((r) => (
                        <option key={r._id} value={r._id}>
                          {r.name} · {r.status} (📞 {r.phone})
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() =>
                        handleAssignRiderSubmit(
                          selectedOrderModal._id,
                          assigningRiderId[selectedOrderModal._id]
                        )
                      }
                      disabled={!assigningRiderId[selectedOrderModal._id]}
                      className="px-4 py-2 rounded-xl bg-green-600 hover:bg-green-700 text-white font-bold text-xs shadow-sm disabled:opacity-40 cursor-pointer"
                    >
                      Assign Rider
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Items */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500">Items</h4>
              <div className="divide-y divide-gray-100 text-xs">
                {selectedOrderModal.items?.map((item, idx) => (
                  <div key={idx} className="py-2 flex justify-between">
                    <span>
                      {item.name} × <b>{item.quantity}</b>
                    </span>
                    <span className="font-semibold">₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Coupons & Total */}
            {selectedOrderModal.couponCode && (
              <div className="flex justify-between items-center text-xs text-green-700 bg-green-50 p-2.5 rounded-xl border border-green-200">
                <span className="flex items-center gap-1 font-bold">
                  <FiTag /> Coupon &quot;{selectedOrderModal.couponCode}&quot; Discount:
                </span>
                <span className="font-bold">-₹{selectedOrderModal.discount}</span>
              </div>
            )}

            <div className="pt-2 border-t flex justify-between items-center text-sm font-bold text-gray-900">
              <span>Grand Total</span>
              <span className="text-green-700 text-base">₹{selectedOrderModal.total}</span>
            </div>

            <button
              onClick={() => setSelectedOrderModal(null)}
              className="w-full rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white hover:bg-slate-800 transition cursor-pointer"
            >
              Close Details
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
