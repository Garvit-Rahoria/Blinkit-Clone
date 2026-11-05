import React, { useState } from "react";
import { FiPlus, FiLayers } from "react-icons/fi";

export default function AdminCategories({
  categories = [],
  products = [],
  onAddCategory,
}) {
  const [newCategoryName, setNewCategoryName] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Merge unique categories from products and categories collection
  const allCategoryNames = Array.from(
    new Set([
      "Dairy, Bread & Eggs",
      "Candies",
      "Cold & Drinks",
      "Munchies",
      "Mouthfresheners",
      ...categories.map((c) => c.name),
      ...products.map((p) => p.category),
    ])
  ).filter(Boolean);

  async function handleAdd(e) {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    setSubmitting(true);
    try {
      await onAddCategory({ name: newCategoryName.trim() });
      setNewCategoryName("");
    } catch (err) {
      // Error is toasted by AdminLayout
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Add Category Section */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs">
        <h3 className="text-sm font-bold text-gray-900 mb-1">Create New Category</h3>
        <p className="text-xs text-gray-400 mb-3">Add product departments to organize catalog</p>

        <form onSubmit={handleAdd} className="flex gap-3 max-w-md">
          <input
            required
            placeholder="e.g. Baby Care or Pet Essentials"
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            className="w-full rounded-xl border border-gray-300 px-3.5 py-2 text-xs outline-none focus:border-green-600"
          />
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-xl bg-green-600 px-4 py-2 text-xs font-bold text-white shadow hover:bg-green-700 transition cursor-pointer shrink-0 disabled:opacity-50"
          >
            <FiPlus size={14} /> {submitting ? "Adding..." : "Add"}
          </button>
        </form>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {allCategoryNames.map((cat, idx) => {
          const productCount = products.filter((p) => p.category === cat).length;
          return (
            <div
              key={idx}
              className="rounded-2xl border border-gray-200 bg-white p-4 shadow-xs flex items-center justify-between"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                  <FiLayers size={18} />
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs font-bold text-gray-900 truncate">{cat}</h4>
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    {productCount} {productCount === 1 ? "product" : "products"}
                  </p>
                </div>
              </div>

              <span className="text-[10px] font-bold bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                Active
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

