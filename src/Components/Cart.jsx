import { useContext } from "react";
import { FiTrash2 } from "react-icons/fi";
import { IoArrowBack } from "react-icons/io5";
import { useNavigate } from "react-router-dom";
import { StoreContext } from "../context/Context";

const CartPage = () => {
  const navigate = useNavigate();
  const { cart, increaseQuantity, decreaseQuantity, removeFromCart } = useContext(StoreContext);
  const total = cart.reduce(
    (sum, item) => sum + Number(item.price || 0) * item.cartQuantity,
    0
  );

  return (
    <div className="min-h-screen bg-gray-100 py-6 sm:py-10">
      <div className="mb-6 px-4 sm:px-6 lg:px-8">
        <button
          onClick={() => navigate("/")}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 sm:px-4 py-2 sm:py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:border-green-500 hover:text-green-600"
        >
          <IoArrowBack className="text-lg" />
          Back
        </button>
      </div>

      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 sm:mb-8 flex flex-col items-start gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">My Cart</h1>
            <p className="mt-1 text-sm text-gray-500">
              Review your items before checkout
            </p>
          </div>
        </div>

        <div className="space-y-4 sm:space-y-5">
          {cart.length === 0 && (
            <div className="rounded-2xl border bg-white p-8 text-center text-gray-600">
              Your cart is empty
            </div>
          )}

          {cart.map((item, index) => (
            <div
              key={item.productId || index}
              className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5 rounded-2xl border bg-white p-4 sm:p-5 shadow-sm"
            >
              {/* Image + Name row on mobile */}
              <div className="flex items-center gap-4 sm:contents">
                <img
                  src={`/${item.image}`}
                  alt={item.name}
                  className="h-20 w-20 sm:h-24 sm:w-24 shrink-0 rounded-xl border object-contain"
                />

                <div className="flex-1 sm:hidden">
                  <h2 className="text-base font-semibold text-gray-800">
                    {item.name}
                  </h2>
                  <p className="mt-1 text-xs text-gray-500">{item.quantity}</p>
                  <p className="mt-1 text-lg font-bold text-green-600">
                    Rs {item.price}
                  </p>
                </div>
              </div>

              {/* Desktop-only details block */}
              <div className="hidden sm:block flex-1">
                <h2 className="text-lg font-semibold text-gray-800">
                  {item.name}
                </h2>
                <p className="mt-1 text-sm text-gray-500">{item.quantity}</p>
                <p className="mt-3 text-xl font-bold text-green-600">
                  Rs {item.price}
                </p>
              </div>

              {/* Controls row */}
              <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-5">
                <div className="flex items-center gap-2 sm:gap-3">
                  <button
                    onClick={() => decreaseQuantity(item.productId)}
                    className="h-9 w-9 sm:h-10 sm:w-10 rounded-lg border text-lg sm:text-xl font-bold hover:bg-gray-100"
                  >
                    -
                  </button>

                  <span className="text-base sm:text-lg font-semibold w-5 text-center">
                    {item.cartQuantity}
                  </span>

                  <button
                    onClick={() => increaseQuantity(item.productId)}
                    className="h-9 w-9 sm:h-10 sm:w-10 rounded-lg bg-green-600 text-lg sm:text-xl font-bold text-white hover:bg-green-700"
                  >
                    +
                  </button>
                </div>

                <button
                  onClick={() => removeFromCart(item.productId)}
                  className="rounded-lg p-2.5 sm:p-3 text-red-500 hover:bg-red-50"
                >
                  <FiTrash2 size={20} />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 sm:mt-8 rounded-2xl border bg-white p-5 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between text-base sm:text-lg">
            <span className="font-medium text-gray-600">Total</span>
            <span className="text-xl sm:text-2xl font-bold text-gray-800">
              Rs {total}
            </span>
          </div>

          <button className="mt-5 sm:mt-6 w-full rounded-xl bg-green-600 py-3.5 sm:py-4 text-base sm:text-lg font-semibold text-white transition hover:bg-green-700">
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  );
};

export default CartPage;