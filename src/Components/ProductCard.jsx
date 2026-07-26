import React, { useContext } from 'react'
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
      className='h-[280px] flex cursor-pointer flex-col justify-between bg-white p-3 rounded-xl shadow hover:shadow-md transition outline-none focus:ring-2 focus:ring-green-500'
    >

      <div>
        <img
          src={`/${image}`}
          alt={name}
          className='w-full h-[120px] object-contain'
        />

        <span className='text-xs bg-gray-200 px-2 py-1 rounded mt-2 inline-block'>
          {deliveryTime}
        </span>

        <h5 className='text-sm font-semibold mt-2 line-clamp-2'>
          {name}
        </h5>

        <span className='text-xs text-gray-500'>
          {quantity}
        </span>
      </div>

      <div className='flex justify-between items-center mt-2'>
        <span className='font-bold'>₹{price}</span>
        {cartItem ? (
          <div className='flex items-center overflow-hidden rounded border border-green-600 text-sm font-semibold'>
            <button
              onClick={(event) => {
                event.stopPropagation();
                decreaseQuantity(productId);
              }}
              className='bg-green-600 px-2 py-1 text-white hover:bg-green-700'
            >
              -
            </button>
            <span className='min-w-8 px-2 text-center text-green-700'>
              {cartItem.cartQuantity}
            </span>
            <button
              onClick={(event) => {
                event.stopPropagation();
                increaseQuantity(productId);
              }}
              className='bg-green-600 px-2 py-1 text-white hover:bg-green-700'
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
                quantity
              })
            }}
            className='bg-green-600 text-white px-3 py-1 rounded text-sm'
          >
            Add
          </button>
        )}
      </div>

    </div>
  );
}
