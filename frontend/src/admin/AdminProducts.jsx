import React, { useState } from "react";
import {
  FiPlus,
  FiTrash2,
  FiEdit2,
  FiSearch,
  FiX,
  FiCheck,
  FiFilter,
  FiLayers,
  FiAlertCircle,
} from "react-icons/fi";

export default function AdminProducts({
  products = [],
  categories = [],
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  searchQuery = "",
}) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null); // Product object being edited
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [stockFilter, setStockFilter] = useState("All"); // "All", "InStock", "OutOfStock"
  const [sortBy, setSortBy] = useState("default"); // "default", "price-low", "price-high", "name-az", "discount"
  const [localSearch, setLocalSearch] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Form state for Add Product
  const [form, setForm] = useState({
    productId: "",
    name: "",
    category: "Dairy, Bread & Eggs",
    quantity: "500 ml",
    price: "",
    mrp: "",
    discount: "",
    image: "dairy/1001.png",
    deliveryTime: "10 minutes",
    inStock: true,
  });

  // Extract unique category names
  const categoryList = Array.from(
    new Set([
      "Dairy, Bread & Eggs",
      "Munchies",
      "Cold & Drinks",
      "Candies",
      "Mouthfresheners",
      ...categories.map((c) => c.name),
      ...products.map((p) => p.category),
    ])
  ).filter(Boolean);

  const query = (localSearch || searchQuery).toLowerCase().trim();

  // Multi-criteria Filtering & Sorting
  const filteredProducts = products
    .filter((p) => {
      // 1. Category Filter
      if (selectedCategory !== "All" && p.category !== selectedCategory) {
        return false;
      }
      // 2. Stock Filter
      if (stockFilter === "InStock" && p.inStock === false) return false;
      if (stockFilter === "OutOfStock" && p.inStock !== false) return false;

      // 3. Search Query
      if (query) {
        const nameMatch = p.name?.toLowerCase().includes(query);
        const idMatch = p.productId?.toLowerCase().includes(query);
        const catMatch = p.category?.toLowerCase().includes(query);
        return nameMatch || idMatch || catMatch;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === "price-low") return (a.price || 0) - (b.price || 0);
      if (sortBy === "price-high") return (b.price || 0) - (a.price || 0);
      if (sortBy === "name-az") return (a.name || "").localeCompare(b.name || "");
      if (sortBy === "discount") return (b.discount || 0) - (a.discount || 0);
      return 0; // default order
    });

  // Submit Add Product
  async function handleAddSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onAddProduct({
        ...form,
        price: Number(form.price),
        mrp: form.mrp ? Number(form.mrp) : null,
        discount: form.discount ? Number(form.discount) : null,
      });
      setShowAddModal(false);
      setForm({
        productId: "",
        name: "",
        category: "Dairy, Bread & Eggs",
        quantity: "500 ml",
        price: "",
        mrp: "",
        discount: "",
        image: "dairy/1001.png",
        deliveryTime: "10 minutes",
        inStock: true,
      });
    } catch {
      // Error handled by parent
    } finally {
      setSubmitting(false);
    }
  }

  // Submit Edit Product
  async function handleEditSubmit(e) {
    e.preventDefault();
    if (!editingProduct) return;
    setSubmitting(true);
    try {
      await onUpdateProduct(editingProduct._id, {
        name: editingProduct.name,
        category: editingProduct.category,
        quantity: editingProduct.quantity,
        price: Number(editingProduct.price),
        mrp: editingProduct.mrp ? Number(editingProduct.mrp) : null,
        discount: editingProduct.discount ? Number(editingProduct.discount) : null,
        image: editingProduct.image,
        inStock: editingProduct.inStock,
      });
      setEditingProduct(null);
    } catch {
      // Error handled by parent
    } finally {
      setSubmitting(false);
    }
  }

  // Quick 1-click stock toggle
  async function toggleQuickStock(product) {
    try {
      await onUpdateProduct(product._id, {
        inStock: product.inStock === false,
      });
    } catch {
      // Handled
    }
  }

  const isFiltered =
    selectedCategory !== "All" || stockFilter !== "All" || sortBy !== "default" || Boolean(query);

  return (
    <div className="space-y-5">
      {/* 1. Category Filter Pills */}
      <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FiLayers className="text-gray-500" />
            <span className="text-xs font-bold uppercase tracking-wider text-gray-600">
              Filter by Category
            </span>
          </div>
          <span className="text-xs text-gray-400">
            Showing {filteredProducts.length} of {products.length} products
          </span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {/* "All" Tab */}
          <button
            onClick={() => setSelectedCategory("All")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition shrink-0 cursor-pointer flex items-center gap-1.5 ${
              selectedCategory === "All"
                ? "bg-slate-900 text-white shadow-xs"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            <span>All Products</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                selectedCategory === "All" ? "bg-white/20 text-white" : "bg-gray-200 text-gray-700"
              }`}
            >
              {products.length}
            </span>
          </button>

          {/* Individual Category Tabs */}
          {categoryList.map((cat) => {
            const count = products.filter((p) => p.category === cat).length;
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  isSelected
                    ? "bg-slate-900 text-white shadow-xs"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                <span>{cat}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    isSelected ? "bg-white/20 text-white" : "bg-gray-200 text-gray-700"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Secondary Filter & Search Bar */}
      <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[280px]">
          {/* Search box */}
          <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 focus-within:border-green-600 focus-within:bg-white transition flex-1 min-w-[200px]">
            <FiSearch className="text-gray-400 text-sm mr-2 shrink-0" />
            <input
              type="text"
              placeholder="Search by product name, ID, category..."
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              className="w-full bg-transparent text-xs text-gray-800 outline-none"
            />
          </div>

          {/* Stock Filter Dropdown */}
          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value)}
            className="rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-xs font-semibold text-gray-700 outline-none focus:border-green-600 cursor-pointer"
          >
            <option value="All">All Stock Status</option>
            <option value="InStock">In Stock Only</option>
            <option value="OutOfStock">Out of Stock Only</option>
          </select>

          {/* Sort By Dropdown */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-xs font-semibold text-gray-700 outline-none focus:border-green-600 cursor-pointer"
          >
            <option value="default">Sort by: Default</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="discount">Highest Discount</option>
            <option value="name-az">Name: A to Z</option>
          </select>

          {/* Reset Filters button */}
          {isFiltered && (
            <button
              onClick={() => {
                setSelectedCategory("All");
                setStockFilter("All");
                setSortBy("default");
                setLocalSearch("");
              }}
              className="text-xs font-semibold text-red-600 hover:underline cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-green-600 hover:bg-green-500 px-4 py-2 text-xs font-bold text-white shadow-md transition cursor-pointer"
        >
          <FiPlus size={16} /> Add Product
        </button>
      </div>

      {/* 3. Products Table */}
      <div className="rounded-2xl border border-gray-200 bg-white shadow-xs overflow-hidden">
        {filteredProducts.length === 0 ? (
          <div className="p-12 text-center text-gray-400">
            <p className="text-4xl mb-2">🏷️</p>
            <p className="text-sm font-semibold text-gray-600">No products match your filter</p>
            <p className="text-xs text-gray-400 mt-1">
              Try resetting the category, stock, or search filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50/75 border-b border-gray-200 text-gray-500 font-bold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3.5 px-4">Item Details</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Unit / Qty</th>
                  <th className="py-3.5 px-4">Price & MRP</th>
                  <th className="py-3.5 px-4">Stock Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredProducts.map((product) => {
                  const inStock = product.inStock !== false;
                  return (
                    <tr key={product._id} className="hover:bg-gray-50/60 transition">
                      {/* Item Thumbnail & Name */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={`/${product.image}`}
                            alt={product.name}
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src =
                                "https://placehold.co/100x100/f3f4f6/16a34a?text=Item";
                            }}
                            className="h-12 w-12 rounded-lg border border-gray-100 object-contain p-1 shrink-0 bg-white"
                          />
                          <div className="min-w-0 max-w-xs">
                            <p className="font-bold text-gray-900 truncate">{product.name}</p>
                            <span className="text-[10px] text-gray-400 font-mono">
                              ID: {product.productId}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-3 px-4">
                        <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-gray-100 text-gray-700">
                          {product.category}
                        </span>
                      </td>

                      {/* Quantity */}
                      <td className="py-3 px-4 text-gray-600 font-medium">{product.quantity}</td>

                      {/* Price & MRP */}
                      <td className="py-3 px-4">
                        <span className="font-bold text-gray-900 text-sm">₹{product.price}</span>
                        {product.mrp && (
                          <span className="text-[10px] text-gray-400 line-through ml-1.5">
                            ₹{product.mrp}
                          </span>
                        )}
                        {product.discount && (
                          <span className="block text-[10px] font-bold text-emerald-600">
                            {product.discount}% OFF
                          </span>
                        )}
                      </td>

                      {/* Stock status (1-click toggle) */}
                      <td className="py-3 px-4">
                        <button
                          onClick={() => toggleQuickStock(product)}
                          title="Click to toggle stock status"
                          className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-1 rounded-full cursor-pointer transition ${
                            inStock
                              ? "bg-green-50 text-green-700 border border-green-200 hover:bg-green-100"
                              : "bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              inStock ? "bg-green-500" : "bg-red-500"
                            }`}
                          />
                          <span>{inStock ? "In Stock" : "Out of Stock"}</span>
                        </button>
                      </td>

                      {/* Action buttons: Edit & Delete */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => setEditingProduct({ ...product })}
                            className="p-1.5 rounded-lg text-gray-500 hover:text-green-700 hover:bg-green-50 transition cursor-pointer"
                            title="Edit product details"
                          >
                            <FiEdit2 size={15} />
                          </button>
                          <button
                            onClick={() => onDeleteProduct(product._id)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                            title="Delete product"
                          >
                            <FiTrash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Product Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-xl bg-white rounded-3xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="font-bold text-lg text-gray-900">Edit Catalog Product</h3>
                <p className="text-xs text-gray-500 font-mono">ID: {editingProduct.productId}</p>
              </div>
              <button
                onClick={() => setEditingProduct(null)}
                className="text-gray-400 hover:text-gray-600 font-bold p-1 rounded-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4 text-xs">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Product Name *</label>
                  <input
                    required
                    value={editingProduct.name}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, name: e.target.value })
                    }
                    className="w-full rounded-xl border border-gray-300 px-3 py-2 outline-none focus:border-green-600"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Category *</label>
                  <select
                    value={editingProduct.category}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, category: e.target.value })
                    }
                    className="w-full rounded-xl border border-gray-300 px-3 py-2 outline-none focus:border-green-600 bg-white"
                  >
                    {categoryList.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Unit / Quantity *
                  </label>
                  <input
                    required
                    value={editingProduct.quantity}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, quantity: e.target.value })
                    }
                    className="w-full rounded-xl border border-gray-300 px-3 py-2 outline-none focus:border-green-600"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Price (₹) *</label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={editingProduct.price}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, price: e.target.value })
                    }
                    className="w-full rounded-xl border border-gray-300 px-3 py-2 outline-none focus:border-green-600"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">MRP (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={editingProduct.mrp || ""}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, mrp: e.target.value })
                    }
                    className="w-full rounded-xl border border-gray-300 px-3 py-2 outline-none focus:border-green-600"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Image File / URL *
                  </label>
                  <input
                    required
                    value={editingProduct.image}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, image: e.target.value })
                    }
                    className="w-full rounded-xl border border-gray-300 px-3 py-2 outline-none focus:border-green-600"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Discount Percentage (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={editingProduct.discount || ""}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, discount: e.target.value })
                    }
                    className="w-full rounded-xl border border-gray-300 px-3 py-2 outline-none focus:border-green-600"
                  />
                </div>
              </div>

              {/* In Stock Toggle */}
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="inStockCheck"
                  checked={editingProduct.inStock !== false}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, inStock: e.target.checked })
                  }
                  className="w-4 h-4 accent-green-600 rounded cursor-pointer"
                />
                <label
                  htmlFor="inStockCheck"
                  className="font-bold text-gray-800 text-xs cursor-pointer"
                >
                  Product is In Stock & Available for Order
                </label>
              </div>

              <div className="pt-3 flex justify-end gap-3 border-t">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="rounded-xl border border-gray-300 px-4 py-2 font-semibold text-gray-700 hover:bg-gray-100 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-green-600 px-5 py-2 font-bold text-white hover:bg-green-700 transition cursor-pointer shadow-md disabled:opacity-50"
                >
                  {submitting ? "Updating..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Product Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-xl bg-white rounded-3xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="font-bold text-lg text-gray-900">Add New Catalog Product</h3>
                <p className="text-xs text-gray-500">Provide details for the item to list in store</p>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-gray-400 hover:text-gray-600 font-bold p-1 rounded-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4 text-xs">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Product ID (Unique) *
                  </label>
                  <input
                    required
                    placeholder="e.g. dairy_55"
                    value={form.productId}
                    onChange={(e) => setForm({ ...form, productId: e.target.value })}
                    className="w-full rounded-xl border border-gray-300 px-3 py-2 outline-none focus:border-green-600"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Category *</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full rounded-xl border border-gray-300 px-3 py-2 outline-none focus:border-green-600 bg-white"
                  >
                    {categoryList.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Product Name *</label>
                <input
                  required
                  placeholder="e.g. Amul Taaza Homogenised Milk 1L"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 outline-none focus:border-green-600"
                />
              </div>

              <div className="grid sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Unit / Quantity *
                  </label>
                  <input
                    required
                    placeholder="e.g. 500 ml or 1 pack"
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                    className="w-full rounded-xl border border-gray-300 px-3 py-2 outline-none focus:border-green-600"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Price (₹) *</label>
                  <input
                    required
                    type="number"
                    min="0"
                    placeholder="34"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full rounded-xl border border-gray-300 px-3 py-2 outline-none focus:border-green-600"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">MRP (Optional)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="40"
                    value={form.mrp}
                    onChange={(e) => setForm({ ...form, mrp: e.target.value })}
                    className="w-full rounded-xl border border-gray-300 px-3 py-2 outline-none focus:border-green-600"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Image File / URL *
                  </label>
                  <input
                    required
                    placeholder="dairy/1001.png or https://..."
                    value={form.image}
                    onChange={(e) => setForm({ ...form, image: e.target.value })}
                    className="w-full rounded-xl border border-gray-300 px-3 py-2 outline-none focus:border-green-600"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Delivery Time Tag
                  </label>
                  <input
                    placeholder="10 minutes"
                    value={form.deliveryTime}
                    onChange={(e) => setForm({ ...form, deliveryTime: e.target.value })}
                    className="w-full rounded-xl border border-gray-300 px-3 py-2 outline-none focus:border-green-600"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-xl border border-gray-300 px-4 py-2 font-semibold text-gray-700 hover:bg-gray-100 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-green-600 px-5 py-2 font-bold text-white hover:bg-green-700 transition cursor-pointer shadow-md disabled:opacity-50"
                >
                  {submitting ? "Saving..." : "Add to Catalog"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
