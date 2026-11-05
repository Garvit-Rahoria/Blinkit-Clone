import React, { useState } from "react";
import {
  FiTruck,
  FiPlus,
  FiTrash2,
  FiPhone,
  FiSearch,
  FiCheckCircle,
  FiClock,
  FiSlash,
  FiUser,
  FiNavigation,
} from "react-icons/fi";
import { toast } from "react-toastify";

export default function AdminRiders({
  riders = [],
  onAddRider,
  onUpdateStatus,
  onDeleteRider,
}) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all"); // all, Available, On Delivery, Offline
  const [showAddModal, setShowAddModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    vehicleNumber: "",
    status: "Available",
  });

  const filtered = riders.filter((r) => {
    const matchesSearch =
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      r.phone.includes(search) ||
      (r.vehicleNumber && r.vehicleNumber.toLowerCase().includes(search.toLowerCase()));

    if (!matchesSearch) return false;

    if (filter === "Available") return r.status === "Available";
    if (filter === "On Delivery") return r.status === "On Delivery";
    if (filter === "Offline") return r.status === "Offline";
    return true;
  });

  const totalRiders = riders.length;
  const availableRiders = riders.filter((r) => r.status === "Available").length;
  const onDeliveryRiders = riders.filter((r) => r.status === "On Delivery").length;
  const offlineRiders = riders.filter((r) => r.status === "Offline").length;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error("Please enter rider name");
      return;
    }
    if (!formData.phone.trim() || !/^[0-9]{10}$/.test(formData.phone.trim())) {
      toast.error("Please enter a valid 10-digit phone number");
      return;
    }

    setSubmitting(true);
    try {
      await onAddRider({
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        vehicleNumber: formData.vehicleNumber.trim() || "Bike",
        status: formData.status,
      });

      setShowAddModal(false);
      setFormData({
        name: "",
        phone: "",
        vehicleNumber: "",
        status: "Available",
      });
    } catch {
      // handled by parent toast
    } finally {
      setSubmitting(false);
    }
  }

  function getStatusBadge(status) {
    switch (status) {
      case "Available":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-green-100 text-green-700">
            <FiCheckCircle size={10} /> Available
          </span>
        );
      case "On Delivery":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700">
            <FiClock size={10} /> On Delivery
          </span>
        );
      case "Offline":
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-500">
            <FiSlash size={10} /> Offline
          </span>
        );
    }
  }

  return (
    <div className="space-y-6">
      {/* Header and Add button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <FiTruck className="text-green-600" /> Delivery Fleet & Riders
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Dispatch 10-minute grocery orders, monitor active riders, and track delivery partners
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white font-bold text-xs shadow-md shadow-green-600/20 transition cursor-pointer self-start sm:self-auto"
        >
          <FiPlus size={16} />
          Add Delivery Partner
        </button>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Total Fleet
            </p>
            <p className="text-2xl font-black text-slate-900 mt-1">{totalRiders}</p>
          </div>
          <div className="h-10 w-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center font-bold">
            <FiTruck size={18} />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Available
            </p>
            <p className="text-2xl font-black text-green-600 mt-1">{availableRiders}</p>
          </div>
          <div className="h-10 w-10 rounded-xl bg-green-50 text-green-600 flex items-center justify-center font-bold">
            <FiCheckCircle size={18} />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              On Delivery
            </p>
            <p className="text-2xl font-black text-amber-600 mt-1">{onDeliveryRiders}</p>
          </div>
          <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
            <FiClock size={18} />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Offline
            </p>
            <p className="text-2xl font-black text-slate-400 mt-1">{offlineRiders}</p>
          </div>
          <div className="h-10 w-10 rounded-xl bg-slate-50 text-slate-400 flex items-center justify-center font-bold">
            <FiSlash size={18} />
          </div>
        </div>
      </div>

      {/* Filters and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="relative w-full md:w-80">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            type="text"
            placeholder="Search rider name, phone, or vehicle..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600 transition"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          {[
            { id: "all", label: `All (${riders.length})` },
            { id: "Available", label: `Available (${availableRiders})` },
            { id: "On Delivery", label: `On Delivery (${onDeliveryRiders})` },
            { id: "Offline", label: `Offline (${offlineRiders})` },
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

      {/* Riders Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-16 text-center text-slate-400">
            <FiTruck size={40} className="mx-auto mb-3 opacity-30 text-slate-600" />
            <p className="text-sm font-bold text-slate-700">No delivery partners found</p>
            <p className="text-xs text-slate-400 mt-1">
              Add your first rider to enable automatic delivery partner assignment.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/75 text-slate-500 uppercase font-bold text-[10px] tracking-wider">
                  <th className="py-3.5 px-4">Rider Details</th>
                  <th className="py-3.5 px-4">Contact Phone</th>
                  <th className="py-3.5 px-4">Vehicle Number</th>
                  <th className="py-3.5 px-4">Status & Dispatch</th>
                  <th className="py-3.5 px-4">Deliveries</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {filtered.map((rider) => (
                  <tr key={rider._id} className="hover:bg-slate-50/80 transition">
                    {/* Rider Info */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-slate-900 text-yellow-400 font-bold flex items-center justify-center text-xs">
                          {rider.name?.[0] || "R"}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900">{rider.name}</p>
                          <p className="text-[10px] text-slate-400">
                            Partner ID: #{rider._id.slice(-6).toUpperCase()}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Phone */}
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-700">
                      <a
                        href={`tel:${rider.phone}`}
                        className="inline-flex items-center gap-1.5 hover:text-green-600 transition"
                      >
                        <FiPhone size={12} className="text-slate-400" />
                        +91 {rider.phone}
                      </a>
                    </td>

                    {/* Vehicle */}
                    <td className="py-3.5 px-4">
                      <span className="font-mono bg-slate-100 border border-slate-200 px-2 py-0.5 rounded text-[11px] font-bold text-slate-800">
                        {rider.vehicleNumber || "Two Wheeler"}
                      </span>
                    </td>

                    {/* Status with quick updater */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        {getStatusBadge(rider.status)}
                        <select
                          value={rider.status}
                          onChange={(e) => onUpdateStatus(rider._id, e.target.value)}
                          className="text-[10px] bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 font-semibold text-slate-600 focus:outline-none focus:border-green-600 cursor-pointer"
                        >
                          <option value="Available">Set Available</option>
                          <option value="On Delivery">Set On Delivery</option>
                          <option value="Offline">Set Offline</option>
                        </select>
                      </div>
                    </td>

                    {/* Deliveries */}
                    <td className="py-3.5 px-4 font-semibold text-slate-800">
                      <span className="font-bold text-green-700">{rider.completedDeliveries || 0}</span> orders
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => onDeleteRider(rider._id)}
                        title="Remove Partner"
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                      >
                        <FiTrash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Rider Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-3xl bg-white border border-slate-200 shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-base">
                <FiTruck className="text-green-600" />
                <span>Add Delivery Partner</span>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider text-[10px] mb-1">
                  Partner Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rahul Sharma"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl font-medium focus:outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider text-[10px] mb-1">
                  10-Digit Mobile Number <span className="text-red-500">*</span>
                </label>
                <div className="flex">
                  <span className="inline-flex items-center px-3 border border-r-0 border-slate-300 rounded-l-xl bg-slate-100 text-slate-600 font-bold">
                    +91
                  </span>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    placeholder="9876543210"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        phone: e.target.value.replace(/[^0-9]/g, ""),
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-r-xl font-mono font-bold focus:outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider text-[10px] mb-1">
                  Vehicle / Bike Number
                </label>
                <input
                  type="text"
                  placeholder="e.g. DL 01 AB 1234 or Honda Activa"
                  value={formData.vehicleNumber}
                  onChange={(e) =>
                    setFormData({ ...formData, vehicleNumber: e.target.value.toUpperCase() })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono uppercase focus:outline-none focus:border-green-600"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider text-[10px] mb-1">
                  Initial Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:border-green-600"
                >
                  <option value="Available">Available (Ready for orders)</option>
                  <option value="Offline">Offline</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 font-bold hover:bg-slate-100 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-green-600 hover:bg-green-700 text-white font-bold shadow-md shadow-green-600/20 transition disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? "Adding..." : "Add Rider"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

