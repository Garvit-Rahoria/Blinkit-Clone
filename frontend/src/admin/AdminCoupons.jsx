import React, { useState } from "react";
import {
  FiTag,
  FiPlus,
  FiTrash2,
  FiCheckCircle,
  FiXCircle,
  FiSearch,
  FiPercent,
  FiDollarSign,
  FiCalendar,
  FiClock,
  FiCopy,
  FiAlertCircle,
} from "react-icons/fi";
import { toast } from "react-toastify";

export default function AdminCoupons({
  coupons = [],
  onAddCoupon,
  onToggleStatus,
  onDeleteCoupon,
}) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all"); // all, active, inactive
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    code: "",
    description: "",
    discountType: "percentage",
    discountAmount: "",
    minOrderAmount: "0",
    maxDiscount: "",
    expiryDate: "",
    usageLimit: "",
  });

  // Filter coupons
  const filtered = coupons.filter((c) => {
    const matchesSearch =
      c.code.toLowerCase().includes(search.toLowerCase()) ||
      (c.description && c.description.toLowerCase().includes(search.toLowerCase()));

    if (!matchesSearch) return false;

    if (filter === "active") return c.isActive;
    if (filter === "inactive") return !c.isActive;
    return true;
  });

  const totalCoupons = coupons.length;
  const activeCoupons = coupons.filter((c) => c.isActive).length;
  const totalRedemptions = coupons.reduce((sum, c) => sum + (c.usedCount || 0), 0);

  function handleCopy(code) {
    navigator.clipboard.writeText(code);
    toast.success(`Coupon code "${code}" copied to clipboard!`, { autoClose: 1800 });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!formData.code.trim()) {
      toast.error("Please enter a coupon code");
      return;
    }
    if (!formData.discountAmount || Number(formData.discountAmount) <= 0) {
      toast.error("Please enter a valid discount value");
      return;
    }

    setSubmitting(true);
    try {
      await onAddCoupon({
        code: formData.code.toUpperCase().trim(),
        description: formData.description.trim(),
        discountType: formData.discountType,
        discountAmount: Number(formData.discountAmount),
        minOrderAmount: Number(formData.minOrderAmount) || 0,
        maxDiscount: formData.maxDiscount ? Number(formData.maxDiscount) : null,
        expiryDate: formData.expiryDate || null,
        usageLimit: formData.usageLimit ? Number(formData.usageLimit) : null,
      });

      setShowCreateModal(false);
      setFormData({
        code: "",
        description: "",
        discountType: "percentage",
        discountAmount: "",
        minOrderAmount: "0",
        maxDiscount: "",
        expiryDate: "",
        usageLimit: "",
      });
    } catch {
      // Error handled by parent toast
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header and Add button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <FiTag className="text-green-600" /> Coupons & Promo Codes
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Create discount vouchers, first-order bonuses, and promotional campaign codes
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white font-bold text-xs shadow-md shadow-green-600/20 transition cursor-pointer self-start sm:self-auto"
        >
          <FiPlus size={16} />
          Create New Coupon
        </button>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Total Coupons
            </p>
            <p className="text-2xl font-black text-slate-900 mt-1">{totalCoupons}</p>
          </div>
          <div className="h-12 w-12 rounded-2xl bg-slate-100 text-slate-600 flex items-center justify-center font-bold text-lg">
            <FiTag size={20} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Active Promo Codes
            </p>
            <p className="text-2xl font-black text-green-600 mt-1">{activeCoupons}</p>
          </div>
          <div className="h-12 w-12 rounded-2xl bg-green-50 text-green-600 flex items-center justify-center font-bold text-lg">
            <FiCheckCircle size={20} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Customer Redemptions
            </p>
            <p className="text-2xl font-black text-blue-600 mt-1">{totalRedemptions}</p>
          </div>
          <div className="h-12 w-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-lg">
            <FiPercent size={20} />
          </div>
        </div>
      </div>

      {/* Filters and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="relative w-full md:w-80">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            type="text"
            placeholder="Search coupon code or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600 transition"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          {[
            { id: "all", label: `All (${coupons.length})` },
            { id: "active", label: `Active (${activeCoupons})` },
            { id: "inactive", label: `Inactive (${totalCoupons - activeCoupons})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                filter === tab.id
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Coupons Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-16 text-center text-slate-400">
            <FiTag size={40} className="mx-auto mb-3 opacity-30 text-slate-600" />
            <p className="text-sm font-bold text-slate-700">No coupons found</p>
            <p className="text-xs text-slate-400 mt-1">
              Click &quot;Create New Coupon&quot; to launch your first promotional discount.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/75 text-slate-500 uppercase font-bold text-[10px] tracking-wider">
                  <th className="py-3.5 px-4">Coupon Code</th>
                  <th className="py-3.5 px-4">Discount</th>
                  <th className="py-3.5 px-4">Min Order</th>
                  <th className="py-3.5 px-4">Usage & Limit</th>
                  <th className="py-3.5 px-4">Expiry</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {filtered.map((coupon) => {
                  const isExpired =
                    coupon.expiryDate && new Date(coupon.expiryDate) < new Date();

                  return (
                    <tr key={coupon._id} className="hover:bg-slate-50/80 transition">
                      {/* Code */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-slate-900 bg-slate-100 border border-slate-300 px-2 py-0.5 rounded text-xs tracking-wider">
                            {coupon.code}
                          </span>
                          <button
                            onClick={() => handleCopy(coupon.code)}
                            title="Copy code"
                            className="p-1 text-slate-400 hover:text-slate-700 rounded transition cursor-pointer"
                          >
                            <FiCopy size={13} />
                          </button>
                        </div>
                        {coupon.description && (
                          <p className="text-[11px] text-slate-500 mt-0.5 max-w-xs truncate">
                            {coupon.description}
                          </p>
                        )}
                      </td>

                      {/* Discount Value */}
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-green-700 flex items-center gap-1">
                          {coupon.discountType === "percentage" ? (
                            <>
                              <span>{coupon.discountAmount}% OFF</span>
                              {coupon.maxDiscount && (
                                <span className="text-[10px] font-normal text-slate-500">
                                  (up to ₹{coupon.maxDiscount})
                                </span>
                              )}
                            </>
                          ) : (
                            <span>₹{coupon.discountAmount} Flat OFF</span>
                          )}
                        </div>
                      </td>

                      {/* Min Order */}
                      <td className="py-3.5 px-4 text-slate-600 font-semibold">
                        {coupon.minOrderAmount > 0 ? `₹${coupon.minOrderAmount}` : "None (₹0)"}
                      </td>

                      {/* Usage */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-slate-900">{coupon.usedCount || 0}</span>
                          <span className="text-slate-400">
                            / {coupon.usageLimit ? `${coupon.usageLimit} max` : "∞"}
                          </span>
                        </div>
                      </td>

                      {/* Expiry */}
                      <td className="py-3.5 px-4">
                        {coupon.expiryDate ? (
                          <span
                            className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                              isExpired ? "text-red-500" : "text-slate-600"
                            }`}
                          >
                            <FiCalendar size={12} />
                            {new Date(coupon.expiryDate).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                            {isExpired && " (Expired)"}
                          </span>
                        ) : (
                          <span className="text-slate-400 text-[11px]">No Expiry</span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        <button
                          onClick={() => onToggleStatus(coupon._id)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer transition ${
                            coupon.isActive
                              ? "bg-green-100 text-green-700 hover:bg-green-200"
                              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                          }`}
                        >
                          {coupon.isActive ? (
                            <>
                              <FiCheckCircle size={11} /> Active
                            </>
                          ) : (
                            <>
                              <FiXCircle size={11} /> Inactive
                            </>
                          )}
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => onDeleteCoupon(coupon._id)}
                          title="Delete Coupon"
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                        >
                          <FiTrash2 size={15} />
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

      {/* Create Coupon Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="w-full max-w-lg rounded-3xl bg-white border border-slate-200 shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-base">
                <FiTag className="text-green-600" />
                <span>Create New Coupon</span>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block font-bold text-slate-700 uppercase tracking-wider text-[10px] mb-1">
                    Coupon Code <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. WELCOME50, BLINKIT20"
                    value={formData.code}
                    onChange={(e) =>
                      setFormData({ ...formData, code: e.target.value.toUpperCase() })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl uppercase font-mono font-bold focus:outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block font-bold text-slate-700 uppercase tracking-wider text-[10px] mb-1">
                    Description
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 50% discount on first grocery order"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider text-[10px] mb-1">
                    Discount Type
                  </label>
                  <select
                    value={formData.discountType}
                    onChange={(e) => setFormData({ ...formData, discountType: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:border-green-600"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="flat">Flat Amount (₹)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider text-[10px] mb-1">
                    Discount Value <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={formData.discountType === "percentage" ? 100 : 10000}
                    placeholder={formData.discountType === "percentage" ? "e.g. 20 (for 20%)" : "e.g. 50 (for ₹50)"}
                    value={formData.discountAmount}
                    onChange={(e) => setFormData({ ...formData, discountAmount: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:border-green-600"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider text-[10px] mb-1">
                    Min Order Value (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    placeholder="e.g. 199 (0 for none)"
                    value={formData.minOrderAmount}
                    onChange={(e) => setFormData({ ...formData, minOrderAmount: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:border-green-600"
                  />
                </div>

                {formData.discountType === "percentage" ? (
                  <div>
                    <label className="block font-bold text-slate-700 uppercase tracking-wider text-[10px] mb-1">
                      Max Discount Cap (₹)
                    </label>
                    <input
                      type="number"
                      min={1}
                      placeholder="e.g. 100 (optional)"
                      value={formData.maxDiscount}
                      onChange={(e) => setFormData({ ...formData, maxDiscount: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:border-green-600"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block font-bold text-slate-700 uppercase tracking-wider text-[10px] mb-1">
                      Usage Limit
                    </label>
                    <input
                      type="number"
                      min={1}
                      placeholder="e.g. 500 (optional)"
                      value={formData.usageLimit}
                      onChange={(e) => setFormData({ ...formData, usageLimit: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:border-green-600"
                    />
                  </div>
                )}

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider text-[10px] mb-1">
                    Expiry Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={formData.expiryDate}
                    onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:border-green-600"
                  />
                </div>

                {formData.discountType === "percentage" && (
                  <div>
                    <label className="block font-bold text-slate-700 uppercase tracking-wider text-[10px] mb-1">
                      Total Usage Limit
                    </label>
                    <input
                      type="number"
                      min={1}
                      placeholder="e.g. 1000 users"
                      value={formData.usageLimit}
                      onChange={(e) => setFormData({ ...formData, usageLimit: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:border-green-600"
                    />
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 font-bold hover:bg-slate-100 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-green-600 hover:bg-green-700 text-white font-bold shadow-md shadow-green-600/20 transition disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? "Creating..." : "Save Coupon"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

