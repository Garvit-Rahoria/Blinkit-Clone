import React, { useState } from "react";
import {
  FiUsers,
  FiSearch,
  FiShield,
  FiUser,
  FiLock,
  FiUnlock,
  FiTrash2,
  FiShoppingBag,
  FiMapPin,
  FiX,
  FiAlertTriangle,
  FiTrendingUp,
} from "react-icons/fi";

export default function AdminUsers({
  users = [],
  orders = [],
  onUpdateRole,
  onToggleBlock,
  onDeleteUser,
  searchQuery = "",
}) {
  const [roleFilter, setRoleFilter] = useState("All"); // "All", "user", "admin", "blocked"
  const [localSearch, setLocalSearch] = useState("");
  const [selectedUserModal, setSelectedUserModal] = useState(null);

  const query = (localSearch || searchQuery).toLowerCase().trim();

  const filteredUsers = users.filter((u) => {
    // Role / Blocked Filter
    if (roleFilter === "admin" && u.role !== "admin") return false;
    if (roleFilter === "user" && u.role !== "user") return false;
    if (roleFilter === "blocked" && !u.isBlocked) return false;

    // Search Query
    if (query) {
      const nameMatch = u.name?.toLowerCase().includes(query);
      const emailMatch = u.email?.toLowerCase().includes(query);
      const roleMatch = u.role?.toLowerCase().includes(query);
      return nameMatch || emailMatch || roleMatch;
    }
    return true;
  });

  // Calculate user order metrics helper
  function getUserMetrics(user) {
    const userOrders = orders.filter(
      (o) => o.user?._id === user._id || o.user?.email === user.email
    );
    const totalSpend = userOrders
      .filter((o) => o.status !== "Cancelled")
      .reduce((sum, o) => sum + (o.total || 0), 0);
    return { userOrders, totalSpend };
  }

  const totalAdmins = users.filter((u) => u.role === "admin").length;
  const totalCustomers = users.filter((u) => u.role !== "admin").length;
  const totalBlocked = users.filter((u) => u.isBlocked).length;

  return (
    <div className="space-y-5">
      {/* 1. Quick Stats Header Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-gray-200 bg-white p-3.5 shadow-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
            Total Users
          </span>
          <p className="text-xl font-extrabold text-gray-900 mt-0.5">{users.length}</p>
        </div>
        <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-3.5 shadow-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
            Customers
          </span>
          <p className="text-xl font-extrabold text-emerald-700 mt-0.5">{totalCustomers}</p>
        </div>
        <div className="rounded-2xl border border-amber-100 bg-amber-50/50 p-3.5 shadow-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
            Admins
          </span>
          <p className="text-xl font-extrabold text-amber-700 mt-0.5">{totalAdmins}</p>
        </div>
        <div className="rounded-2xl border border-red-100 bg-red-50/50 p-3.5 shadow-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-red-800">
            Blocked
          </span>
          <p className="text-xl font-extrabold text-red-700 mt-0.5">{totalBlocked}</p>
        </div>
      </div>

      {/* 2. Filter Bar & Search */}
      <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "All", label: `All Users (${users.length})` },
            { id: "user", label: `Customers (${totalCustomers})` },
            { id: "admin", label: `Admins (${totalAdmins})` },
            { id: "blocked", label: `Blocked (${totalBlocked})` },
          ].map((tab) => {
            const isSelected = roleFilter === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setRoleFilter(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  isSelected
                    ? "bg-slate-900 text-white shadow-xs"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 focus-within:border-green-600 focus-within:bg-white transition w-full sm:w-64">
          <FiSearch className="text-gray-400 text-sm mr-2 shrink-0" />
          <input
            type="text"
            placeholder="Search by name, email..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            className="w-full bg-transparent text-xs text-gray-800 outline-none"
          />
        </div>
      </div>

      {/* 3. Users Table */}
      <div className="rounded-2xl border border-gray-200 bg-white shadow-xs overflow-hidden">
        {filteredUsers.length === 0 ? (
          <div className="p-12 text-center text-gray-400 text-xs">
            No user accounts match your filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50/75 border-b border-gray-200 text-gray-500 font-bold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3.5 px-4">User</th>
                  <th className="py-3.5 px-4">Email</th>
                  <th className="py-3.5 px-4">Role</th>
                  <th className="py-3.5 px-4">Account Status</th>
                  <th className="py-3.5 px-4">Orders & LTV</th>
                  <th className="py-3.5 px-4">Joined</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredUsers.map((user) => {
                  const { userOrders, totalSpend } = getUserMetrics(user);
                  const isAdmin = user.role === "admin";
                  const isPrimaryAdmin =
                    user.email?.toLowerCase() === "admin@blinkit.com" ||
                    user.email?.toLowerCase() === "garvitrahoria2004@gmail.com" ||
                    user.name === "Blinkit Admin";
                  const isBlocked = user.isBlocked === true;

                  return (
                    <tr key={user._id} className="hover:bg-gray-50/60 transition">
                      {/* Avatar & Name */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`h-8 w-8 rounded-full flex items-center justify-center font-bold text-xs uppercase shrink-0 ${
                              isAdmin
                                ? "bg-amber-100 text-amber-800 border border-amber-300"
                                : "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {user.name?.[0] || "U"}
                          </div>
                          <div>
                            <span className="font-bold text-gray-900 block">{user.name}</span>
                            <span className="text-[10px] text-gray-400 font-mono">
                              ID: {user._id?.slice(-6).toUpperCase()}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Email */}
                      <td className="py-3.5 px-4 text-gray-600 font-mono text-[11px]">
                        {user.email}
                      </td>

                      {/* Role */}
                      <td className="py-3.5 px-4">
                        {isPrimaryAdmin ? (
                          <span
                            className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-100 px-2.5 py-1 text-[10px] font-extrabold text-amber-900 shadow-xs select-none"
                            title="Protected Super Administrator account"
                          >
                            🛡️ Super Admin
                          </span>
                        ) : (
                          <select
                            value={user.role}
                            onChange={(e) => onUpdateRole && onUpdateRole(user._id, e.target.value)}
                            className={`rounded-lg border px-2 py-0.5 text-[10px] font-bold outline-none cursor-pointer transition ${
                              isAdmin
                                ? "bg-amber-50 text-amber-800 border-amber-200"
                                : "bg-gray-100 text-gray-700 border-gray-200"
                            }`}
                          >
                            <option value="user">Customer</option>
                            <option value="admin">Admin</option>
                          </select>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        <button
                          onClick={() => onToggleBlock && onToggleBlock(user._id)}
                          disabled={isAdmin}
                          title={isAdmin ? "Cannot block administrator" : "Click to toggle block"}
                          className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full cursor-pointer transition ${
                            isBlocked
                              ? "bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                              : "bg-green-50 text-green-700 border border-green-200 hover:bg-green-100"
                          } disabled:opacity-50 disabled:cursor-not-allowed`}
                        >
                          {isBlocked ? <FiLock size={10} /> : <FiUnlock size={10} />}
                          <span>{isBlocked ? "Blocked" : "Active"}</span>
                        </button>
                      </td>

                      {/* Orders & Total Spend */}
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-gray-800 block">
                          ₹{totalSpend.toLocaleString("en-IN")}
                        </span>
                        <span className="text-[10px] text-gray-400">
                          {userOrders.length} {userOrders.length === 1 ? "order" : "orders"}
                        </span>
                      </td>

                      {/* Joined Date */}
                      <td className="py-3.5 px-4 text-gray-400 text-[11px]">
                        {user.createdAt
                          ? new Date(user.createdAt).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })
                          : "—"}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => setSelectedUserModal(user)}
                            className="px-2.5 py-1 rounded-lg text-xs font-semibold text-green-700 hover:bg-green-50 transition cursor-pointer"
                          >
                            Profile & Orders
                          </button>
                          {!isAdmin && (
                            <button
                              onClick={() => onDeleteUser && onDeleteUser(user._id)}
                              className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                              title="Delete user"
                            >
                              <FiTrash2 size={14} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 4. Customer 360° Profile & Order History Modal */}
      {selectedUserModal && (() => {
        const { userOrders, totalSpend } = getUserMetrics(selectedUserModal);
        const isAdmin = selectedUserModal.role === "admin";
        const isBlocked = selectedUserModal.isBlocked === true;

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
            <div className="w-full max-w-2xl bg-white rounded-3xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150">
              {/* Header */}
              <div className="flex items-center justify-between border-b pb-3">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-sm uppercase">
                    {selectedUserModal.name?.[0] || "U"}
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-gray-900">
                      {selectedUserModal.name}
                    </h3>
                    <p className="text-xs text-gray-500 font-mono">{selectedUserModal.email}</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedUserModal(null)}
                  className="text-gray-400 hover:text-gray-600 font-bold p-1 rounded-lg cursor-pointer"
                >
                  <FiX size={18} />
                </button>
              </div>

              {/* Quick Metrics */}
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl bg-gray-50 p-3 border border-gray-100 text-center">
                  <span className="text-[10px] font-bold uppercase text-gray-400 block">
                    Total Orders
                  </span>
                  <span className="text-lg font-extrabold text-gray-900">{userOrders.length}</span>
                </div>
                <div className="rounded-xl bg-emerald-50/60 p-3 border border-emerald-100 text-center">
                  <span className="text-[10px] font-bold uppercase text-emerald-800 block">
                    Lifetime Spend (LTV)
                  </span>
                  <span className="text-lg font-extrabold text-green-700">
                    ₹{totalSpend.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="rounded-xl bg-gray-50 p-3 border border-gray-100 text-center">
                  <span className="text-[10px] font-bold uppercase text-gray-400 block">
                    Account Status
                  </span>
                  <span
                    className={`inline-block mt-0.5 text-xs font-bold px-2 py-0.5 rounded-full ${
                      isBlocked ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"
                    }`}
                  >
                    {isBlocked ? "Blocked" : "Active"}
                  </span>
                </div>
              </div>

              {/* Order History */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
                  Order History ({userOrders.length})
                </h4>
                {userOrders.length === 0 ? (
                  <p className="text-xs text-gray-400 py-4 text-center border rounded-xl">
                    No orders placed yet by this customer.
                  </p>
                ) : (
                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                    {userOrders.map((order) => (
                      <div
                        key={order._id}
                        className="rounded-xl border border-gray-200 p-3 text-xs flex justify-between items-center bg-gray-50/50"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-gray-900 font-mono">
                              #{order._id.slice(-6).toUpperCase()}
                            </span>
                            <span className="text-[10px] text-gray-400">
                              {new Date(order.createdAt).toLocaleDateString("en-IN", {
                                day: "numeric",
                                month: "short",
                              })}
                            </span>
                          </div>
                          <p className="text-[11px] text-gray-500 mt-0.5">
                            {order.items?.length || 0} item(s) • {order.paymentMethod?.toUpperCase()}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="font-bold text-gray-900 block">₹{order.total}</span>
                          <span className="text-[10px] font-bold px-2 py-0.2 rounded-full bg-white border border-gray-200 text-gray-700">
                            {order.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Actions Footer */}
              <div className="pt-3 border-t flex flex-wrap justify-between items-center gap-2">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      if (onToggleBlock) {
                        onToggleBlock(selectedUserModal._id);
                        setSelectedUserModal({
                          ...selectedUserModal,
                          isBlocked: !selectedUserModal.isBlocked,
                        });
                      }
                    }}
                    disabled={isAdmin}
                    className={`px-3 py-1.5 text-xs font-bold rounded-xl border transition cursor-pointer ${
                      isBlocked
                        ? "border-green-600 bg-green-50 text-green-700 hover:bg-green-100"
                        : "border-red-300 bg-red-50 text-red-600 hover:bg-red-100"
                    } disabled:opacity-50`}
                  >
                    {isBlocked ? "Unblock Account" : "Block Account"}
                  </button>
                </div>

                <button
                  onClick={() => setSelectedUserModal(null)}
                  className="px-4 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition cursor-pointer"
                >
                  Close Profile
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
