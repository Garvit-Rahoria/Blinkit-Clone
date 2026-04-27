import React, { useRef } from "react";
import ProductCard from "./ProductCard";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";

export default function HorizontalSlider({ products = [], title }) {

    const sliderRef = useRef();

    const scrollLeft = () => {
        sliderRef.current.scrollBy({
            left: -300,
            behavior: "smooth"
        });
    };

    const scrollRight = () => {
        sliderRef.current.scrollBy({
            left: 300,
            behavior: "smooth"
        });
    };

    return (
        <div className="relative p-4 bg-gray-100">

            {/* Left Button */}
            <button
                onClick={scrollLeft}
                className="absolute left-0 top-1/2 -translate-y-1/2 z-0 bg-white shadow p-2 rounded-full"
            >
                <FaChevronLeft />
            </button>

            {/* Title */}
            <h2 className="text-2xl mx-3 my-2 font-bold mb-3">{title}</h2>

            {/* Slider */}
            <div
                ref={sliderRef}
                className="flex gap-4 overflow-x-auto scroll-smooth no-scrollbar"
            >
                {
                    products.map((data) => (
                        <div
                            key={data.productId}
                            className="min-w-[180px] max-w-[180px]"
                        >
                            <ProductCard {...data} />
                        </div>
                    ))
                }
            </div>

            {/* Right Button */}
            <button
                onClick={scrollRight}
                className="absolute right-0 top-1/2 -translate-y-1/2 z-0 bg-white shadow p-2 rounded-full"
            >
                <FaChevronRight />
            </button>

        </div>
    );
}