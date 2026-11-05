import React, { useRef } from "react";
import ProductCard from "./ProductCard";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";

export default function HorizontalSlider({ products = [], title }) {
  const sliderRef = useRef(null);

  const scrollLeft = () => {
    if (!sliderRef.current) return;
    sliderRef.current.scrollBy({
      left: -320,
      behavior: "smooth",
    });
  };

  const scrollRight = () => {
    if (!sliderRef.current) return;
    sliderRef.current.scrollBy({
      left: 320,
      behavior: "smooth",
    });
  };

  if (!products.length) return null;

  return (
    <div className="relative px-4 py-5 bg-gray-50 border-b border-gray-200">
      <div className="max-w-7xl mx-auto relative group">
        {/* Title */}
        <div className="flex items-center justify-between mb-3 px-1">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900">{title}</h2>
          <span className="text-xs text-gray-500 font-medium">
            {products.length} {products.length === 1 ? "item" : "items"}
          </span>
        </div>

        {/* Left Button */}
        <button
          onClick={scrollLeft}
          aria-label="Scroll Left"
          className="absolute -left-3 top-[55%] -translate-y-1/2 z-10 hidden sm:flex items-center justify-center bg-white shadow-lg p-2.5 rounded-full border border-gray-200 hover:bg-gray-50 hover:scale-105 transition cursor-pointer text-gray-700"
        >
          <FaChevronLeft size={14} />
        </button>

        {/* Slider container */}
        <div
          ref={sliderRef}
          className="flex gap-3 sm:gap-4 overflow-x-auto scroll-smooth pb-2 pt-1 no-scrollbar"
        >
          {products.map((data) => (
            <div
              key={data.productId}
              className="min-w-[170px] max-w-[170px] sm:min-w-[190px] sm:max-w-[190px] shrink-0"
            >
              <ProductCard {...data} />
            </div>
          ))}
        </div>

        {/* Right Button */}
        <button
          onClick={scrollRight}
          aria-label="Scroll Right"
          className="absolute -right-3 top-[55%] -translate-y-1/2 z-10 hidden sm:flex items-center justify-center bg-white shadow-lg p-2.5 rounded-full border border-gray-200 hover:bg-gray-50 hover:scale-105 transition cursor-pointer text-gray-700"
        >
          <FaChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}
