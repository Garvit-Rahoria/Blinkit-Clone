import { useContext } from "react";
import { FiClock } from "react-icons/fi";
import { IoArrowBack } from "react-icons/io5";
import { useNavigate, useParams } from "react-router-dom";
import { StoreContext } from "../context/Context";
import { apiRequest } from "../api";
import { useEffect, useState } from "react";

export default function ProductDetail() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { cart, addToCart, increaseQuantity, decreaseQuantity } =
    useContext(StoreContext);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest(`/products/${productId}`)
      .then(setProduct)
      .finally(() => setLoading(false));
  }, [productId]);
  const cartItem = cart.find((item) => item.productId === productId);

  if (loading) return <main className="min-h-screen bg-gray-100 p-10 text-center">Loading product...</main>;
  if (!product) {
    return (
      <main className="min-h-screen bg-gray-100 px-4 py-10">
        <div className="mx-auto max-w-4xl rounded-xl bg-white p-8 text-center shadow-sm">
          <h1 className="text-2xl font-bold text-gray-800">Product not found</h1>
          <button
            onClick={() => navigate("/")}
            className="mt-6 rounded-lg bg-green-600 px-5 py-2.5 font-semibold text-white hover:bg-green-700"
          >
            Go Home
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100 px-4 py-8">
      <div className="mx-auto max-w-6xl">
        <button
          onClick={() => navigate(-1)}
          className="mb-6 inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm hover:border-green-500 hover:text-green-600"
        >
          <IoArrowBack className="text-lg" />
          Back
        </button>

        <section className="grid gap-8 rounded-xl bg-white p-5 shadow-sm md:grid-cols-2 md:p-8 mb-10">
          <div className="flex min-h-[320px] items-center justify-center rounded-xl border bg-gray-50 p-6">
            <img
              src={`/${product.image}`}
              alt={product.name}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = "https://placehold.co/400x400/f3f4f6/16a34a?text=Blinkit";
              }}
              className="max-h-[360px] w-full object-contain"
            />
          </div>

          <div className="flex flex-col justify-center">
            <div className="mb-4 inline-flex w-fit items-center gap-2 rounded-md bg-gray-100 px-3 py-1 text-sm font-medium text-gray-700">
              <FiClock />
              {product.deliveryTime}
            </div>

            <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">
              {product.name}
            </h1>
            <p className="mt-3 text-base text-gray-500">{product.quantity}</p>

            <div className="mt-6 flex items-end gap-3">
              <span className="text-3xl font-bold text-gray-900">
                Rs {product.price}
              </span>
              {product.mrp && (
                <span className="text-lg text-gray-400 line-through">
                  Rs {product.mrp}
                </span>
              )}
            </div>

            {product.discount && (
              <p className="mt-2 text-sm font-semibold text-green-700">
                {product.discount}% off
              </p>
            )}

            <div className="mt-8">
              {cartItem ? (
                <div className="inline-flex items-center overflow-hidden rounded-lg border border-green-600 text-lg font-semibold">
                  <button
                    onClick={() => decreaseQuantity(product.productId)}
                    className="bg-green-600 px-5 py-3 text-white hover:bg-green-700"
                  >
                    -
                  </button>
                  <span className="min-w-14 px-4 text-center text-green-700">
                    {cartItem.cartQuantity}
                  </span>
                  <button
                    onClick={() => increaseQuantity(product.productId)}
                    className="bg-green-600 px-5 py-3 text-white hover:bg-green-700"
                  >
                    +
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => addToCart(product)}
                  className="rounded-lg bg-green-600 px-8 py-3 text-lg font-semibold text-white hover:bg-green-700"
                >
                  Add to cart
                </button>
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
