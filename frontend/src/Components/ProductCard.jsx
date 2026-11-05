import React, { useContext } from 'react';
import { StoreContext } from '../context/Context';
import { useNavigate } from 'react-router-dom';

export default function ProductCard({ productId, name, image, price, deliveryTime, quantity }) {
  const { cart, addToCart, increaseQuantity, decreaseQuantity } = useContext(StoreContext);
  const navigate = useNavigate();
  const cartItem = cart.find((item) => item.productId === productId);
  const openDetail = () => navigate(`/product/${productId}`);

  return (
    <div
      onClick={openDetail}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          openDetail();
        }
      }}
      role="button"
      tabIndex={0}
      className="h-[285px] flex cursor-pointer flex-col justify-between bg-white p-3 rounded-xl shadow-xs hover:shadow-md transition outline-none focus:ring-2 focus:ring-green-500 border border-gray-100"
    >
      <div>
        <img
          src={`/${image}`}
          alt={name}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = "https://placehold.co/200x200/f3f4f6/16a34a?text=Blinkit";
          }}
          className="w-full h-[120px] object-contain"
          loading="lazy"
        />

        <span className="text-[10px] font-semibold bg-gray-100 text-gray-700 px-2 py-0.5 rounded mt-2 inline-block">
          {deliveryTime || "10 mins"}
        </span>

        <h5 className="text-xs sm:text-sm font-semibold mt-1.5 line-clamp-2 text-gray-800 leading-tight">
          {name}
        </h5>

        <span className="text-xs text-gray-500 mt-1 block">
          {quantity}
        </span>
      </div>

      <div className="flex justify-between items-center mt-2 pt-2 border-t border-gray-50">
        <span className="font-bold text-gray-900 text-sm sm:text-base">₹{price}</span>
        {cartItem ? (
          <div className="flex items-center overflow-hidden rounded-lg border border-green-600 text-xs sm:text-sm font-bold">
            <button
              onClick={(event) => {
                event.stopPropagation();
                decreaseQuantity(productId);
              }}
              className="bg-green-600 px-2 py-1 text-white hover:bg-green-700 transition cursor-pointer"
            >
              -
            </button>
            <span className="min-w-6 px-1 text-center text-green-700">
              {cartItem.cartQuantity}
            </span>
            <button
              onClick={(event) => {
                event.stopPropagation();
                increaseQuantity(productId);
              }}
              className="bg-green-600 px-2 py-1 text-white hover:bg-green-700 transition cursor-pointer"
            >
              +
            </button>
          </div>
        ) : (
          <button
            onClick={(event) => {
              event.stopPropagation();
              addToCart({
                productId,
                name,
                image,
                price,
                deliveryTime,
                quantity,
              });
            }}
            className="border border-green-600 text-green-600 hover:bg-green-600 hover:text-white font-bold px-3.5 py-1 rounded-lg text-xs transition uppercase cursor-pointer"
          >
            Add
          </button>
        )}
      </div>
    </div>
  );
}
