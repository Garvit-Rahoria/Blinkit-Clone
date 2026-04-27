import React from 'react'

export default function ProductCard({ name, image, price, deliveryTime, quantity }) {

  return (
    <div className='h-[280px] flex flex-col justify-between bg-white p-3 rounded-xl shadow hover:shadow-md transition'>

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
        <button className='bg-green-600 text-white px-3 py-1 rounded text-sm'>
          Add
        </button>
      </div>

    </div>
  );
}