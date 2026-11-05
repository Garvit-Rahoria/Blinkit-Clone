import React from 'react';

function CategoryOne({ onSelectCategory, selectedCategory }) {
  const items = [
    {
      name: "Dairy, Bread & Eggs",
      path: "https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=270/layout-engine/2022-11/Slice-2_10.png"
    },
    {
      name: "Munchies",
      path: "https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=270/layout-engine/2022-11/Slice-3_9.png"
    },
    {
      name: "Cold & Drinks",
      path: "https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=270/layout-engine/2022-11/Slice-4_9.png"
    },
    {
      name: "Candies",
      path: "https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=270/layout-engine/2022-11/Slice-5_4.png"
    },
    {
      name: "Mouthfresheners",
      path: "https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=270/layout-engine/2022-12/paan-corner_web.png"
    },
    {
      name: "Instant Food",
      path: "https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=270/layout-engine/2022-11/Slice-6_5.png"
    },
    {
      name: "Tea & Coffee",
      path: "https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=270/layout-engine/2022-11/Slice-7_3.png"
    },
    {
      name: "Bakery & Biscuits",
      path: "https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=270/layout-engine/2022-11/Slice-8_4.png"
    },
    {
      name: "Sweet Tooth",
      path: "https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=270/layout-engine/2025-11/Slice-7-1_0.png"
    },
    {
      name: "Atta, Rice & Dal",
      path: "https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=270/layout-engine/2022-11/Slice-10.png"
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500">
          Shop by Category
        </h3>
        {selectedCategory && (
          <button
            onClick={() => onSelectCategory?.(null)}
            className="text-xs font-semibold text-green-600 hover:underline cursor-pointer"
          >
            Show All
          </button>
        )}
      </div>

      <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-7 lg:grid-cols-10 gap-2 sm:gap-3">
        {items.map((data, index) => {
          const isSelected = selectedCategory === data.name;
          return (
            <button
              key={index}
              onClick={() => onSelectCategory?.(isSelected ? null : data.name)}
              className={`flex flex-col items-center justify-center p-1.5 rounded-xl transition border text-left cursor-pointer group ${
                isSelected
                  ? "border-green-600 bg-green-50 shadow-sm"
                  : "border-transparent hover:border-gray-200 hover:bg-gray-50"
              }`}
            >
              <img
                src={data.path}
                alt={data.name}
                className="w-full h-auto object-contain transition-transform duration-200 group-hover:scale-105"
                loading="lazy"
              />
              <span className={`text-[10px] sm:text-[11px] font-medium text-center mt-1 line-clamp-1 ${
                isSelected ? "text-green-700 font-bold" : "text-gray-700"
              }`}>
                {data.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default CategoryOne;
