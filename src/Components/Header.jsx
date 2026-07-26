import { useContext } from "react";
import { FaCaretDown, FaRegUserCircle } from "react-icons/fa";
import { GrCart } from "react-icons/gr";
import { IoSearch } from "react-icons/io5";
import { useLocation, useNavigate } from "react-router-dom";
import { StoreContext } from "../context/Context";

export default function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const { cart } = useContext(StoreContext);
  const totalItems = cart.length;
  const totalPrice = cart.reduce(
    (sum, item) => sum + Number(item.price || 0) * item.cartQuantity,
    0
  );
  const hasCartItems = totalItems > 0;
  const showMobileCart = totalItems > 0 && location.pathname !== "/cart";

  return (
    <header className="sticky left-0 top-0 z-10 w-full bg-white shadow">
      <div className="mx-auto hidden h-16 max-w-7xl items-center justify-between border-b border-gray-200 px-6 lg:flex">
        <button
          onClick={() => navigate("/")}
          className="h-full border-r cursor-pointer border-gray-300 py-2 pr-10 text-left text-[37px] font-bold text-yellow-500"
        >
          blink<span className="text-green-600">it</span>
        </button>

        <div className="px-12">
          <span className="text-lg font-bold">Delivery in 8 minutes</span>
          <p className="flex items-center">
            Railway station, Gopalbari...
            <FaCaretDown />
          </p>
        </div>

        <div className="flex flex-1 items-center rounded-2xl bg-gray-200 px-6 py-2">
          <IoSearch className="text-md" />
          <input type="text" className="w-full px-4 outline-none" />
        </div>

        <div className="flex gap-10 px-10">
          <button to="/login" className="mx-5 font-medium">Login</button>
          <button
            onClick={() => hasCartItems && navigate("/cart")}
            disabled={!hasCartItems}
            className={`group flex items-center gap-3 rounded-xl px-4 py-2 text-white shadow-md transition-all duration-200 ${
              hasCartItems
                ? "cursor-pointer bg-green-600 hover:bg-green-700 hover:shadow-lg active:scale-[0.98]"
                : "cursor-not-allowed bg-gray-400 opacity-70"
            }`}
          >
            <div className="relative">
              <GrCart className="mr-2 text-xl" />
              {totalItems > 0 && (
                <span className="absolute -right-0.5 -top-2 flex h-4.5 w-4.5 min-w-[18px] items-center justify-center rounded-full bg-white text-[10px] font-bold text-green-700 shadow-sm">
                  {totalItems}
                </span>
              )}
            </div>

            <div className="flex flex-col items-start leading-none">
              <span className="text-[11px] font-medium tracking-wide opacity-90">
                {totalItems} {totalItems === 1 ? "item" : "items"}
              </span>
              <span className="mt-0.5 text-sm font-semibold tracking-tight">
                Rs {totalPrice}
              </span>
            </div>
          </button>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl flex-col gap-y-3 border-b border-gray-200 px-6 py-4 lg:hidden">
        <div className="flex items-center justify-between px-2">
          <div>
            <span className="text-lg font-bold">Delivery in 8 minutes</span>
            <p className="flex items-center">
              Railway station, Gopalbari...
              <FaCaretDown />
            </p>
          </div>
          <span>
            <FaRegUserCircle className="text-2xl" />
          </span>
        </div>

        <div className="flex flex-1 items-center rounded-2xl bg-gray-200 px-6 py-2">
          <IoSearch className="text-md" />
          <input type="text" className="w-full px-4 outline-none" />
        </div>
      </div>

      {showMobileCart && (
        <button
          onClick={() => navigate("/cart")}
          className="fixed inset-x-4 bottom-4 z-50 flex items-center justify-between rounded-xl bg-green-600 px-4 py-3 text-white shadow-lg transition active:scale-[0.98] lg:hidden"
        >
          <div className="flex items-center gap-3">
            <div className="relative rounded-lg bg-green-700 p-2">
              <GrCart className="text-xl" />
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1 text-[11px] font-bold text-green-700 shadow">
                {totalItems}
              </span>
            </div>

            <div className="text-left leading-tight">
              <p className="text-sm font-semibold">
                {totalItems} {totalItems === 1 ? "item" : "items"}
              </p>
              <p className="text-xs opacity-90">Rs {totalPrice}</p>
            </div>
          </div>

          <span className="text-sm font-bold">View cart</span>
        </button>
      )}
    </header>
  );
}
