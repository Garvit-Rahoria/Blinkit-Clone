import { useContext, useState, useRef, useEffect } from "react";
import {
  FiSearch,
  FiChevronDown,
  FiUser,
  FiPackage,
  FiShield,
  FiLogOut,
  FiMapPin,
  FiX,
  FiShoppingCart,
} from "react-icons/fi";
import { useLocation, useNavigate } from "react-router-dom";
import { StoreContext } from "../context/Context";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-toastify";

export default function Header({ onSearch }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { cart, cartCount, cartTotal } = useContext(StoreContext);
  const { user, logout, isAdmin, isAuthenticated } = useAuth();

  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [currentLocation, setCurrentLocation] = useState("Railway station, Gopalbari, Jaipur");

  const dropdownRef = useRef(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setProfileDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const hasCartItems = cart.length > 0;
  const showMobileCart =
    hasCartItems && location.pathname !== "/cart" && location.pathname !== "/checkout";

  function handleLogout() {
    logout();
    setProfileDropdownOpen(false);
    setMobileMenuOpen(false);
    toast.info("Logged out successfully", { autoClose: 1800 });
    navigate("/");
  }

  const firstName = user?.name ? user.name.split(" ")[0] : "Account";

  return (
    <>
      <header className="sticky top-0 z-30 w-full bg-white border-b border-gray-200 shadow-xs">
        {/* Desktop Header */}
        <div className="mx-auto hidden h-20 max-w-7xl items-center justify-between px-6 lg:flex gap-4">
          {/* 1. Left: Brand Logo */}
          <button
            onClick={() => navigate("/")}
            className="flex items-center cursor-pointer transition hover:opacity-90 shrink-0 text-left"
          >
            <span className="text-[38px] font-black tracking-tight text-[#F8CB46]">
              blink<span className="text-[#0C831F]">it</span>
            </span>
          </button>

          {/* Divider */}
          <div className="h-9 w-px bg-gray-200 mx-1 shrink-0" />

          {/* 2. Delivery Time & Location Selector */}
          <button
            onClick={() => setLocationModalOpen(true)}
            className="flex flex-col items-start px-2 py-1.5 rounded-xl hover:bg-gray-50 transition cursor-pointer shrink-0 max-w-[240px] text-left"
          >
            <span className="text-[14px] font-extrabold text-gray-900 leading-tight">
              Delivery in 8 minutes
            </span>
            <span className="flex items-center gap-1 text-[11px] text-gray-500 font-medium truncate w-full mt-0.5">
              <span className="truncate">{currentLocation}</span>
              <FiChevronDown size={14} className="text-gray-400 shrink-0" />
            </span>
          </button>

          {/* 3. Search Bar */}
          <div className="flex-1 max-w-2xl mx-2">
            <div className="flex items-center rounded-xl bg-[#F8F8F8] border border-gray-200/80 px-4 py-3 focus-within:border-[#0C831F] focus-within:bg-white focus-within:ring-2 focus-within:ring-green-600/10 transition duration-150">
              <FiSearch className="text-lg text-gray-400 mr-3 shrink-0" />
              <input
                type="text"
                onChange={(event) => onSearch?.(event.target.value)}
                placeholder='Search "milk", "bread", "chips", "cold drinks"...'
                className="w-full bg-transparent text-sm text-gray-800 placeholder-gray-400 outline-none font-medium"
              />
            </div>
          </div>

          {/* 4. Right Side: Auth/Profile & Cart */}
          <div className="flex items-center gap-5 shrink-0">
            {/* User Profile or Login */}
            {isAuthenticated ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-gray-100/80 transition cursor-pointer border border-transparent hover:border-gray-200"
                >
                  <div className="h-8 w-8 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs uppercase shadow-xs">
                    {user?.name?.[0] || "U"}
                  </div>
                  <div className="text-left leading-tight">
                    <span className="text-sm font-bold text-gray-800 block truncate max-w-[100px]">
                      {firstName}
                    </span>
                    <span className="text-[10px] text-gray-500 font-medium">My Account</span>
                  </div>
                  <FiChevronDown
                    size={14}
                    className={`text-gray-400 transition-transform duration-200 ${
                      profileDropdownOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {/* Profile Dropdown Menu */}
                {profileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white p-2 shadow-xl border border-gray-100 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="p-3 border-b border-gray-100 bg-gray-50/60 rounded-xl mb-1">
                      <p className="font-bold text-sm text-gray-900 truncate">{user?.name}</p>
                      <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                      <span className="mt-1.5 inline-block text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-md">
                        {user?.role === "admin" ? "Store Administrator" : "Customer"}
                      </span>
                    </div>

                    <div className="space-y-0.5 text-xs font-semibold text-gray-700">
                      <button
                        onClick={() => {
                          setProfileDropdownOpen(false);
                          navigate("/orders");
                        }}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gray-100 transition cursor-pointer text-left"
                      >
                        <FiPackage size={16} className="text-gray-500" />
                        <span>My Orders</span>
                      </button>

                      {isAdmin && (
                        <button
                          onClick={() => {
                            setProfileDropdownOpen(false);
                            navigate("/admin");
                          }}
                          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg bg-green-50 text-green-800 hover:bg-green-100 transition cursor-pointer text-left"
                        >
                          <FiShield size={16} className="text-green-700" />
                          <span>Admin Control Center</span>
                        </button>
                      )}

                      <div className="my-1 border-t border-gray-100" />

                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-red-600 hover:bg-red-50 transition cursor-pointer text-left"
                      >
                        <FiLogOut size={16} />
                        <span>Log Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => navigate("/login")}
                className="text-base font-bold text-gray-800 hover:text-[#0C831F] px-4 py-2 rounded-xl hover:bg-gray-50 transition cursor-pointer"
              >
                Login
              </button>
            )}

            {/* Cart Button */}
            <button
              onClick={() => hasCartItems && navigate("/cart")}
              disabled={!hasCartItems}
              className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-white transition-all duration-200 ${
                hasCartItems
                  ? "bg-[#0C831F] hover:bg-[#0A6E1A] shadow-md hover:shadow-lg cursor-pointer active:scale-[0.98]"
                  : "bg-gray-300 text-gray-500 cursor-not-allowed opacity-80"
              }`}
            >
              <div className="relative">
                <FiShoppingCart size={22} />
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-white text-[11px] font-black text-[#0C831F] shadow-xs">
                    {cartCount}
                  </span>
                )}
              </div>

              <div className="flex flex-col items-start leading-none text-left">
                {hasCartItems ? (
                  <>
                    <span className="text-[11px] font-semibold opacity-95">
                      {cartCount} {cartCount === 1 ? "item" : "items"}
                    </span>
                    <span className="mt-1 text-sm font-extrabold tracking-tight">
                      ₹{cartTotal}
                    </span>
                  </>
                ) : (
                  <span className="text-sm font-bold">My Cart</span>
                )}
              </div>
            </button>
          </div>
        </div>

        {/* Mobile Header */}
        <div className="flex flex-col gap-2.5 px-4 py-3 lg:hidden">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button onClick={() => navigate("/")} className="text-2xl font-black text-[#F8CB46]">
                blink<span className="text-[#0C831F]">it</span>
              </button>

              <button
                onClick={() => setLocationModalOpen(true)}
                className="border-l border-gray-200 pl-2 text-left"
              >
                <span className="text-[11px] font-black block text-gray-900 leading-tight">
                  8 mins delivery
                </span>
                <span className="flex items-center text-[10px] text-gray-500 truncate max-w-[130px]">
                  {currentLocation}
                  <FiChevronDown className="ml-0.5 shrink-0" />
                </span>
              </button>
            </div>

            <button
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 text-gray-700 hover:text-green-700 rounded-xl hover:bg-gray-100"
            >
              <FiUser size={22} />
            </button>
          </div>

          <div className="flex items-center rounded-xl bg-gray-100 px-3 py-2.5 border border-gray-200">
            <FiSearch className="text-gray-400 text-base mr-2" />
            <input
              type="text"
              onChange={(event) => onSearch?.(event.target.value)}
              placeholder="Search products..."
              className="w-full bg-transparent text-xs text-gray-800 outline-none"
            />
          </div>
        </div>

        {/* Mobile Slide-Over Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs lg:hidden">
            <div className="w-80 bg-white h-full shadow-2xl p-6 flex flex-col justify-between animate-in slide-in-from-right duration-200">
              <div>
                <div className="flex items-center justify-between border-b pb-4 mb-4">
                  <h3 className="font-extrabold text-lg text-gray-900">My Account</h3>
                  <button
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg"
                  >
                    <FiX size={20} />
                  </button>
                </div>

                {isAuthenticated ? (
                  <div className="space-y-4">
                    <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4">
                      <p className="font-bold text-gray-900">{user?.name}</p>
                      <p className="text-xs text-gray-500 truncate mt-0.5">{user?.email}</p>
                      <span className="mt-2 inline-block text-[10px] font-bold uppercase tracking-wider bg-[#0C831F] text-white px-2 py-0.5 rounded">
                        {user?.role === "admin" ? "Admin" : "Customer"}
                      </span>
                    </div>

                    <div className="space-y-1 pt-2">
                      <button
                        onClick={() => {
                          setMobileMenuOpen(false);
                          navigate("/orders");
                        }}
                        className="w-full flex items-center gap-3 font-semibold text-gray-800 hover:text-green-700 py-3 border-b border-gray-100 text-sm"
                      >
                        <FiPackage size={18} /> My Orders
                      </button>

                      {isAdmin && (
                        <button
                          onClick={() => {
                            setMobileMenuOpen(false);
                            navigate("/admin");
                          }}
                          className="w-full flex items-center gap-3 font-bold text-[#0C831F] py-3 border-b border-gray-100 text-sm"
                        >
                          <FiShield size={18} /> Admin Control Center
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="py-8 text-center">
                    <p className="text-sm text-gray-500 mb-4">
                      Log in to access your orders and fast checkout.
                    </p>
                    <button
                      onClick={() => {
                        setMobileMenuOpen(false);
                        navigate("/login");
                      }}
                      className="w-full rounded-xl bg-[#0C831F] py-3 text-sm font-bold text-white shadow-md hover:bg-[#0A6E1A]"
                    >
                      Login / Sign Up
                    </button>
                  </div>
                )}
              </div>

              {isAuthenticated && (
                <button
                  onClick={handleLogout}
                  className="w-full rounded-xl border border-red-200 bg-red-50 py-3 text-sm font-bold text-red-600 hover:bg-red-100 transition"
                >
                  Log Out
                </button>
              )}
            </div>
          </div>
        )}

        {/* Floating Mobile Cart Pill */}
        {showMobileCart && (
          <button
            onClick={() => navigate("/cart")}
            className="fixed inset-x-4 bottom-4 z-40 flex items-center justify-between rounded-2xl bg-[#0C831F] px-4 py-3 text-white shadow-2xl transition active:scale-[0.98] lg:hidden"
          >
            <div className="flex items-center gap-3">
              <div className="relative rounded-xl bg-black/20 p-2">
                <FiShoppingCart size={20} />
                <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-white text-[11px] font-black text-[#0C831F] shadow-xs">
                  {cartCount}
                </span>
              </div>
              <div className="text-left leading-tight">
                <p className="text-xs font-semibold opacity-95">
                  {cartCount} {cartCount === 1 ? "item" : "items"}
                </p>
                <p className="text-sm font-black">₹{cartTotal}</p>
              </div>
            </div>

            <span className="text-xs font-extrabold uppercase tracking-wide bg-white text-[#0C831F] px-3.5 py-2 rounded-xl shadow-xs">
              View Cart &rarr;
            </span>
          </button>
        )}
      </header>

      {/* Location Selector Modal */}
      {locationModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <FiMapPin className="text-[#0C831F] text-lg" />
                <h3 className="font-bold text-base text-gray-900">Change Delivery Location</h3>
              </div>
              <button
                onClick={() => setLocationModalOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <FiX size={18} />
              </button>
            </div>

            <p className="text-xs text-gray-500">
              Select or type your delivery location to view instant 8-minute delivery availability.
            </p>

            <div className="space-y-2">
              {[
                "Railway station, Gopalbari, Jaipur",
                "Malviya Nagar, Sector 4, Jaipur",
                "Vaishali Nagar, Amrapali Circle, Jaipur",
                "Mansarovar, Madhyam Marg, Jaipur",
              ].map((loc) => (
                <button
                  key={loc}
                  onClick={() => {
                    setCurrentLocation(loc);
                    setLocationModalOpen(false);
                  }}
                  className={`w-full text-left p-3 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                    currentLocation === loc
                      ? "border-[#0C831F] bg-green-50/50 text-[#0C831F]"
                      : "border-gray-200 hover:bg-gray-50 text-gray-700"
                  }`}
                >
                  📍 {loc}
                </button>
              ))}
            </div>

            <button
              onClick={() => setLocationModalOpen(false)}
              className="w-full rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white hover:bg-slate-800 transition"
            >
              Confirm Location
            </button>
          </div>
        </div>
      )}
    </>
  );
}
