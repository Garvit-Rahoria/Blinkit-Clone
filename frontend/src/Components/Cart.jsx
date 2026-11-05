import { useContext, useState } from "react";
import { FiTrash2, FiClock, FiShield, FiTag, FiArrowRight, FiAlertTriangle, FiShoppingBag } from "react-icons/fi";
import { IoArrowBack } from "react-icons/io5";
import { useNavigate } from "react-router-dom";
import { StoreContext } from "../context/Context";

const CartPage = () => {
  const navigate = useNavigate();
  const { cart, cartTotal, increaseQuantity, decreaseQuantity, removeFromCart, clearCart } =
    useContext(StoreContext);

  const [showClearModal, setShowClearModal] = useState(false);

  const totalItemsCount = cart.reduce((sum, i) => sum + (i.cartQuantity || 1), 0);

  return (
    <div className="min-h-screen bg-gray-50 py-4 sm:py-8 pb-28 lg:pb-12">
      <div className="mx-auto max-w-5xl px-3 sm:px-6">
        {/* Top Header Bar */}
        <div className="mb-4 sm:mb-6 flex items-center justify-between gap-2">
          <button
            onClick={() => navigate("/")}
            className="inline-flex items-center gap-1.5 sm:gap-2 rounded-xl border border-gray-200 bg-white px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-gray-700 shadow-2xs hover:border-green-600 hover:text-green-700 transition cursor-pointer"
          >
            <IoArrowBack className="text-base sm:text-lg" />
            <span>Continue Shopping</span>
          </button>

          {cart.length > 0 && (
            <button
              onClick={() => setShowClearModal(true)}
              className="text-xs font-semibold text-red-600 hover:text-red-700 hover:underline px-2 py-1 cursor-pointer transition"
            >
              Clear Cart
            </button>
          )}
        </div>

        {/* Page Title & Count */}
        <div className="mb-4 sm:mb-6">
          <h1 className="text-xl sm:text-3xl font-black text-gray-900 tracking-tight">
            My Cart
          </h1>
          <p className="mt-0.5 text-xs sm:text-sm text-gray-500">
            {totalItemsCount} {totalItemsCount === 1 ? "item" : "items"} in your grocery basket
          </p>
        </div>

        {cart.length === 0 ? (
          <div className="rounded-3xl border border-gray-200 bg-white p-8 sm:p-14 text-center shadow-xs max-w-md mx-auto my-6 sm:my-10">
            <div className="w-20 h-20 mx-auto rounded-full bg-green-50 flex items-center justify-center text-4xl mb-4 text-green-600 shadow-inner">
              🛒
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-gray-800">Your cart is empty</h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-1.5 mb-6">
              Looks like you haven&apos;t added any groceries to your cart yet.
            </p>
            <button
              onClick={() => navigate("/")}
              className="w-full rounded-xl bg-green-600 px-6 py-3 text-xs sm:text-sm font-bold text-white shadow-md shadow-green-600/20 hover:bg-green-700 transition cursor-pointer"
            >
              Browse Superfast Groceries
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
            {/* Left Column: Cart Items List */}
            <div className="lg:col-span-7 xl:col-span-8 space-y-3 sm:space-y-4">
              {/* Blinkit Delivery Guarantee Banner */}
              <div className="rounded-2xl bg-gradient-to-r from-emerald-500/10 via-green-500/5 to-transparent border border-emerald-200/80 p-3 sm:p-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="h-8 w-8 rounded-xl bg-green-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                    <FiClock size={16} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-bold text-gray-900 truncate">
                      Delivery in 10-15 Minutes
                    </p>
                    <p className="text-[11px] text-green-700 font-medium truncate">
                      Shipment of {totalItemsCount} items from your nearest dark store
                    </p>
                  </div>
                </div>
                <span className="shrink-0 text-[10px] sm:text-xs font-bold text-green-800 bg-green-100 border border-green-200 px-2 py-0.5 rounded-full uppercase">
                  Superfast
                </span>
              </div>

              {/* Items Card List */}
              <div className="space-y-2.5 sm:space-y-3">
                {cart.map((item, index) => {
                  const imageSrc = item.image?.startsWith("http")
                    ? item.image
                    : item.image?.startsWith("/")
                    ? item.image
                    : `/${item.image || ""}`;

                  const itemTotal = Number(item.price || 0) * (item.cartQuantity || 1);

                  return (
                    <div
                      key={item.productId || index}
                      className="rounded-2xl border border-gray-200 bg-white p-3 sm:p-4 shadow-2xs hover:shadow-xs transition"
                    >
                      <div className="flex gap-3 sm:gap-4 items-start">
                        {/* Product Image */}
                        <div className="h-16 w-16 sm:h-20 sm:w-20 shrink-0 rounded-xl border border-gray-100 p-1 bg-gray-50/50 flex items-center justify-center">
                          <img
                            src={imageSrc}
                            alt={item.name}
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src =
                                "https://placehold.co/100x100/f3f4f6/16a34a?text=Item";
                            }}
                            className="max-h-full max-w-full object-contain"
                          />
                        </div>

                        {/* Product Info & Actions */}
                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          {/* Top part: Name & Trash Button */}
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <h2 className="text-xs sm:text-sm font-bold text-gray-900 line-clamp-2 leading-snug">
                                {item.name}
                              </h2>
                              {item.quantity && (
                                <p className="text-[11px] text-gray-500 mt-0.5">
                                  {item.quantity}
                                </p>
                              )}
                            </div>

                            {/* Remove Icon */}
                            <button
                              onClick={() => removeFromCart(item.productId)}
                              className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer shrink-0"
                              title="Remove item"
                            >
                              <FiTrash2 size={16} />
                            </button>
                          </div>

                          {/* Bottom Row: Price & Quantity Stepper */}
                          <div className="mt-3 flex items-center justify-between gap-2">
                            <div className="flex items-baseline gap-1.5 min-w-0">
                              <span className="text-sm sm:text-base font-black text-gray-900">
                                ₹{itemTotal}
                              </span>
                              {(item.cartQuantity || 1) > 1 && (
                                <span className="text-[10px] text-gray-400 font-medium">
                                  (₹{item.price}/item)
                                </span>
                              )}
                            </div>

                            {/* Responsive Quantity Stepper */}
                            <div className="flex items-center overflow-hidden rounded-xl border border-green-600 bg-white shadow-2xs shrink-0">
                              <button
                                type="button"
                                onClick={() => decreaseQuantity(item.productId)}
                                className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center bg-green-50 text-green-700 hover:bg-green-600 hover:text-white transition font-black text-sm cursor-pointer select-none"
                                title="Decrease"
                              >
                                -
                              </button>
                              <span className="min-w-7 px-1.5 text-center text-xs sm:text-sm font-bold text-green-800">
                                {item.cartQuantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => increaseQuantity(item.productId)}
                                className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center bg-green-600 text-white hover:bg-green-700 transition font-black text-sm cursor-pointer select-none"
                                title="Increase"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Promo Code Teaser */}
              <div className="rounded-2xl border border-dashed border-green-300 bg-green-50/50 p-3 sm:p-3.5 flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 text-green-800 font-semibold">
                  <FiTag className="text-green-600 text-sm shrink-0" />
                  <span>Have a promo code? Apply at checkout for extra savings!</span>
                </div>
                <button
                  onClick={() => navigate("/checkout")}
                  className="text-green-700 font-bold hover:underline shrink-0 text-xs"
                >
                  View Offers &rarr;
                </button>
              </div>
            </div>

            {/* Right Column: Bill Details (Desktop Sticky, Mobile Inline) */}
            <div className="lg:col-span-5 xl:col-span-4">
              <div className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5 shadow-xs lg:sticky lg:top-24 space-y-4">
                <div className="flex items-center justify-between pb-2.5 border-b border-gray-100">
                  <h2 className="text-sm sm:text-base font-bold text-gray-900">
                    Bill Summary
                  </h2>
                  <span className="text-xs text-gray-500 font-medium">
                    {totalItemsCount} {totalItemsCount === 1 ? "item" : "items"}
                  </span>
                </div>

                <div className="space-y-2.5 text-xs sm:text-sm">
                  <div className="flex justify-between text-gray-600">
                    <span>Items Total</span>
                    <span className="font-semibold text-gray-900">₹{cartTotal}</span>
                  </div>
                  <div className="flex justify-between text-gray-600 items-center">
                    <span>Delivery Partner Fee</span>
                    <span className="text-green-700 font-bold bg-green-50 px-2 py-0.5 rounded text-[11px]">
                      FREE
                    </span>
                  </div>
                  <div className="flex justify-between text-gray-600 items-center">
                    <span>Handling Fee</span>
                    <span className="text-gray-700 font-medium">₹0</span>
                  </div>

                  <div className="flex justify-between text-sm sm:text-base font-black text-gray-900 pt-3 border-t border-gray-200">
                    <span>Grand Total</span>
                    <span className="text-green-700 text-base sm:text-lg">₹{cartTotal}</span>
                  </div>
                </div>

                {/* Desktop Checkout Button */}
                <button
                  onClick={() => navigate("/checkout")}
                  className="hidden lg:flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 py-3.5 text-sm font-bold text-white shadow-md shadow-green-600/20 hover:bg-green-700 transition cursor-pointer"
                >
                  <span>Proceed to Checkout</span>
                  <FiArrowRight size={16} />
                </button>

                {/* Safety & Cancellation Note */}
                <div className="pt-2 border-t border-gray-100 space-y-1.5 text-[11px] text-gray-400">
                  <div className="flex items-center gap-1.5 text-gray-600">
                    <FiShield className="text-green-600 shrink-0" size={13} />
                    <span>Safe & Hygienic packaging guaranteed</span>
                  </div>
                  <p className="leading-relaxed">
                    Orders once placed cannot be cancelled after the delivery partner is assigned.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Sticky Bottom Floating Checkout Bar (Visible only on mobile/tablets < lg) */}
      {cart.length > 0 && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-gray-200 px-4 py-3 shadow-2xl animate-in slide-in-from-bottom duration-200">
          <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                To Pay
              </p>
              <div className="flex items-baseline gap-1.5">
                <span className="text-lg font-black text-green-700">₹{cartTotal}</span>
                <span className="text-[11px] text-gray-500 font-medium">
                  ({totalItemsCount} {totalItemsCount === 1 ? "item" : "items"})
                </span>
              </div>
            </div>

            <button
              onClick={() => navigate("/checkout")}
              className="flex items-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-xs sm:text-sm font-bold text-white shadow-md shadow-green-600/30 hover:bg-green-700 transition cursor-pointer"
            >
              <span>Proceed to Checkout</span>
              <FiArrowRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Clear Cart Confirmation Modal */}
      {showClearModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <FiAlertTriangle size={24} />
            </div>

            <div>
              <h3 className="text-base font-bold text-gray-900">Clear your cart?</h3>
              <p className="text-xs text-gray-500 mt-1">
                Are you sure you want to remove all {totalItemsCount} items from your cart?
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowClearModal(false)}
                className="flex-1 rounded-xl border border-gray-300 py-2.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition cursor-pointer"
              >
                Keep Items
              </button>
              <button
                type="button"
                onClick={() => {
                  clearCart();
                  setShowClearModal(false);
                }}
                className="flex-1 rounded-xl bg-red-600 py-2.5 text-xs font-bold text-white shadow-md shadow-red-600/20 hover:bg-red-700 transition cursor-pointer"
              >
                Clear Cart
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartPage;
