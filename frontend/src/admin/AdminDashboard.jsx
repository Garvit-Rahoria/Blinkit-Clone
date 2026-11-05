import React from "react";
import {
  FiTrendingUp,
  FiShoppingBag,
  FiBox,
  FiUsers,
  FiClock,
  FiCheckCircle,
  FiArrowUpRight,
  FiPlus,
} from "react-icons/fi";

export default function AdminDashboard({
  stats,
  orders = [],
  products = [],
  users = [],
  setActiveTab,
  onUpdateOrderStatus,
}) {
  const totalRevenue = stats?.totalRevenue ?? orders.filter(o => o.status !== "Cancelled").reduce((sum, o) => sum + (o.total || 0), 0);
  const totalOrders = stats?.totalOrders ?? orders.length;
  const totalProducts = stats?.totalProducts ?? products.length;
  const totalUsers = stats?.totalUsers ?? users.length;
  const pendingOrders = stats?.pendingOrders ?? orders.filter(o => ["Placed", "Confirmed", "Preparing"].includes(o.status)).length;
  const deliveredOrders = stats?.deliveredOrders ?? orders.filter(o => o.status === "Delivered").length;

  const statCards = [
    {
      title: "Total Revenue",
      value: `₹${totalRevenue.toLocaleString("en-IN")}`,
      subtitle: "Gross sales value",
      icon: FiTrendingUp,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
      border: "border-emerald-100",
    },
    {
      title: "Total Orders",
      value: totalOrders,
      subtitle: `${pendingOrders} currently active`,
      icon: FiShoppingBag,
      color: "text-blue-600",
      bg: "bg-blue-50",
      border: "border-blue-100",
    },
    {
      title: "Active Catalog",
      value: totalProducts,
      subtitle: "Products listed online",
      icon: FiBox,
      color: "text-purple-600",
      bg: "bg-purple-50",
      border: "border-purple-100",
    },
    {
      title: "Registered Users",
      value: totalUsers,
      subtitle: "Customer accounts",
      icon: FiUsers,
      color: "text-amber-600",
      bg: "bg-amber-50",
      border: "border-amber-100",
    },
  ];

  const recentOrders = orders.slice(0, 6);

  const statusBadge = {
    Placed: "bg-blue-50 text-blue-700 border-blue-200",
    Confirmed: "bg-indigo-50 text-indigo-700 border-indigo-200",
    Preparing: "bg-yellow-50 text-yellow-700 border-yellow-200",
    "Out for Delivery": "bg-purple-50 text-purple-700 border-purple-200",
    Delivered: "bg-green-50 text-green-700 border-green-200",
    Cancelled: "bg-red-50 text-red-700 border-red-200",
  };

  return (
    <div className="space-y-6">
      {/* 4 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              className={`rounded-2xl border ${card.border} bg-white p-5 shadow-xs transition hover:shadow-md`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
                  {card.title}
                </span>
                <div className={`p-2.5 rounded-xl ${card.bg} ${card.color}`}>
                  <Icon size={18} />
                </div>
              </div>
              <div className="mt-4">
                <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
                  {card.value}
                </h3>
                <p className="mt-1 text-xs text-gray-500">{card.subtitle}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Action Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 p-6 text-white shadow-md flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-block text-[11px] font-bold uppercase tracking-wider bg-green-500/20 text-green-400 px-2.5 py-0.5 rounded-full border border-green-500/30 mb-2">
            Operations Center
          </span>
          <h2 className="text-xl font-bold">Store Orders & Fulfillment Live</h2>
          <p className="text-xs text-slate-300 mt-1 max-w-xl">
            You have <b className="text-amber-400">{pendingOrders} active orders</b> requiring fulfillment and {deliveredOrders} successfully delivered.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveTab("products")}
            className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 px-4 py-2 text-xs font-bold text-white transition cursor-pointer"
          >
            <FiPlus size={14} /> Add Product
          </button>
          <button
            onClick={() => setActiveTab("orders")}
            className="inline-flex items-center gap-2 rounded-xl bg-green-600 hover:bg-green-500 px-4 py-2 text-xs font-bold text-white shadow-md transition cursor-pointer"
          >
            Manage Orders <FiArrowUpRight size={14} />
          </button>
        </div>
      </div>

      {/* Recent Orders & Fulfillment Status */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Orders Table */}
        <div className="lg:col-span-2 rounded-2xl border border-gray-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100">
            <div>
              <h3 className="text-base font-bold text-gray-900">Recent Customer Orders</h3>
              <p className="text-xs text-gray-400">Latest orders placed across the store</p>
            </div>
            <button
              onClick={() => setActiveTab("orders")}
              className="text-xs font-bold text-green-700 hover:text-green-800 hover:underline cursor-pointer"
            >
              View All ({totalOrders}) &rarr;
            </button>
          </div>

          {recentOrders.length === 0 ? (
            <p className="py-8 text-center text-xs text-gray-400">No orders received yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-gray-100 text-gray-400 font-bold uppercase tracking-wider">
                    <th className="pb-3">Order ID</th>
                    <th className="pb-3">Customer</th>
                    <th className="pb-3">Amount</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 text-right">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {recentOrders.map((order) => (
                    <tr key={order._id} className="hover:bg-gray-50/80 transition">
                      <td className="py-3 font-bold text-gray-900">
                        #{order._id.slice(-6).toUpperCase()}
                      </td>
                      <td className="py-3 text-gray-600">
                        <span className="font-semibold block text-gray-800">
                          {order.user?.name || "Customer"}
                        </span>
                        <span className="text-[10px] text-gray-400 truncate max-w-[150px] block">
                          {order.user?.email || "N/A"}
                        </span>
                      </td>
                      <td className="py-3 font-bold text-gray-900">₹{order.total}</td>
                      <td className="py-3">
                        <select
                          value={order.status}
                          onChange={(e) => onUpdateOrderStatus && onUpdateOrderStatus(order._id, e.target.value)}
                          className={`rounded-lg border px-2 py-0.5 text-[10px] font-bold outline-none cursor-pointer transition ${
                            statusBadge[order.status] || "bg-gray-100 text-gray-700 border-gray-300"
                          }`}
                        >
                          {["Placed", "Confirmed", "Preparing", "Out for Delivery", "Delivered", "Cancelled"].map((s) => (
                            <option key={s} value={s} className="bg-white text-gray-900">
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3 text-right text-gray-400 text-[11px]">
                        {new Date(order.createdAt).toLocaleTimeString("en-IN", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Quick Insights Card */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs">
            <h3 className="text-base font-bold text-gray-900 mb-4 pb-2 border-b border-gray-100">
              Delivery Breakdown
            </h3>
            <div className="space-y-3.5">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-gray-600 font-medium">
                  <FiClock className="text-amber-500" /> Pending Dispatch
                </span>
                <span className="font-bold text-gray-900">{pendingOrders}</span>
              </div>
              <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-amber-500 h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${totalOrders ? (pendingOrders / totalOrders) * 100 : 0}%`,
                  }}
                />
              </div>

              <div className="flex items-center justify-between text-xs pt-2">
                <span className="flex items-center gap-2 text-gray-600 font-medium">
                  <FiCheckCircle className="text-green-600" /> Completed Deliveries
                </span>
                <span className="font-bold text-gray-900">{deliveredOrders}</span>
              </div>
              <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-green-600 h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${totalOrders ? (deliveredOrders / totalOrders) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-emerald-50/50 p-5 shadow-xs">
            <h4 className="font-bold text-sm text-emerald-900 mb-1">Quick Tip</h4>
            <p className="text-xs text-emerald-700 leading-relaxed">
              Updating order status instantly updates customer tracking in their "My Orders" tab and notifies delivery riders.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

