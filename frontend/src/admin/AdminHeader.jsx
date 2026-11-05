import React from "react";
import { FiMenu, FiSearch, FiBell, FiExternalLink } from "react-icons/fi";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function AdminHeader({ activeTab, setSidebarOpen, searchQuery, setSearchQuery }) {
  const { user } = useAuth();

  const titles = {
    dashboard: "Dashboard Overview",
    orders: "Orders Management",
    products: "Products Catalog",
    categories: "Categories Management",
    users: "Customers & Staff Directory",
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-white border-b border-gray-200 px-4 sm:px-8 flex items-center justify-between">
      {/* Left: Mobile hamburger & Page Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setSidebarOpen(true)}
          className="p-2 text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-100 lg:hidden cursor-pointer"
        >
          <FiMenu size={22} />
        </button>

        <div>
          <h1 className="text-base sm:text-xl font-bold text-gray-900 leading-tight">
            {titles[activeTab] || "Admin Portal"}
          </h1>
          <p className="text-[11px] text-gray-400 hidden sm:block">
            Blinkit Control System · Realtime Updates
          </p>
        </div>
      </div>

      {/* Right: Search, Status & Profile */}
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Quick Search */}
        <div className="hidden md:flex items-center bg-gray-100 border border-gray-200 rounded-xl px-3 py-1.5 focus-within:border-green-600 focus-within:bg-white transition w-56 lg:w-72">
          <FiSearch className="text-gray-400 text-sm mr-2 shrink-0" />
          <input
            type="text"
            placeholder="Search records..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent text-xs text-gray-700 outline-none"
          />
        </div>

        {/* Live Store Status pill */}
        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-50 border border-green-200 text-green-700 text-xs font-semibold">
          <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
          <span>Store Live</span>
        </div>

        {/* View Customer Store Link */}
        <Link
          to="/"
          target="_blank"
          className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-gray-700 hover:text-green-600 px-3 py-1.5 rounded-lg border border-gray-200 hover:border-green-300 transition"
        >
          <FiExternalLink size={13} />
          View Store
        </Link>

        {/* Admin Avatar */}
        <div className="flex items-center gap-2 pl-2 border-l border-gray-200">
          <div className="h-8 w-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs uppercase shadow-xs">
            {user?.name?.[0] || "A"}
          </div>
          <div className="hidden xl:block text-left leading-tight">
            <span className="text-xs font-bold text-gray-800 block">{user?.name || "Admin"}</span>
            <span className="text-[10px] text-green-600 font-semibold uppercase">Superadmin</span>
          </div>
        </div>
      </div>
    </header>
  );
}

