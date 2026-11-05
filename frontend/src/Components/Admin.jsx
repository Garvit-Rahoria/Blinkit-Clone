import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../api";
import { useAuth } from "../context/AuthContext";
import Swal from "sweetalert2";

const statuses = ["Placed", "Confirmed", "Preparing", "Out for Delivery", "Delivered", "Cancelled"];

export default function Admin() {
  const navigate = useNavigate();
  const { token, user, isAdmin, authLoading } = useAuth();
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("orders");
  const [form, setForm] = useState({
    productId: "",
    name: "",
    category: "Dairy, Bread & Eggs",
    quantity: "",
    price: "",
    mrp: "",
    image: "",
    deliveryTime: "10 minutes",
  });

  const activeToken = token || localStorage.getItem("blinkitToken");
  const authHeader = { headers: { Authorization: `Bearer ${activeToken}` } };

  useEffect(() => {
    if (authLoading) return;

    if (!activeToken) {
      navigate("/login");
      return;
    }

    if (user && user.role !== "admin") {
      setError("Access denied: You do not have admin permissions.");
      setLoading(false);
      return;
    }

    Promise.all([
      apiRequest("/admin/orders", authHeader),
      apiRequest("/products?limit=1000"),
    ])
      .then(([orderData, productData]) => {
        setOrders(Array.isArray(orderData) ? orderData : []);
        setProducts(productData.products || []);
      })
      .catch((e) => setError(e.message || "Failed to load admin data"))
      .finally(() => setLoading(false));
  }, [activeToken, user, authLoading, navigate]);

  async function updateStatus(id, status) {
    try {
      const updated = await apiRequest(`/admin/orders/${id}/status`, {
        method: "PATCH",
        ...authHeader,
        body: JSON.stringify({ status }),
      });
      setOrders((items) => items.map((item) => (item._id === id ? updated : item)));
    } catch (e) {
      alert(e.message || "Failed to update status");
    }
  }

  async function deleteProduct(id) {
    const product = products.find((p) => p._id === id);
    const result = await Swal.fire({
      title: "Delete Product?",
      html: `Are you sure you want to delete <b>"${product?.name || "this product"}"</b>?<br><span style="font-size: 13px; color: #64748b;">This product will be permanently removed from catalog.</span>`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#64748b",
      confirmButtonText: "Yes, Delete It",
      cancelButtonText: "Cancel",
      reverseButtons: true,
      focusCancel: true,
      customClass: {
        popup: "rounded-2xl shadow-2xl",
        confirmButton: "rounded-xl font-bold px-5 py-2.5",
        cancelButton: "rounded-xl font-medium px-5 py-2.5",
      },
    });

    if (!result.isConfirmed) return;

    try {
      await apiRequest(`/admin/products/${id}`, {
        method: "DELETE",
        ...authHeader,
      });
      setProducts((items) => items.filter((p) => p._id !== id));
      Swal.fire({
        icon: "success",
        title: "Product Deleted!",
        text: `"${product?.name || "Product"}" has been deleted.`,
        timer: 1600,
        showConfirmButton: false,
      });
    } catch (e) {
      Swal.fire({
        icon: "error",
        title: "Deletion Failed",
        text: e.message || "Failed to delete product",
      });
    }
  }

  async function addProduct(event) {
    event.preventDefault();
    try {
      const product = await apiRequest("/admin/products", {
        method: "POST",
        ...authHeader,
        body: JSON.stringify({
          ...form,
          price: Number(form.price),
          mrp: form.mrp ? Number(form.mrp) : null,
        }),
      });
      setProducts((items) => [product, ...items]);
      setForm({
        productId: "",
        name: "",
        category: "Dairy, Bread & Eggs",
        quantity: "",
        price: "",
        mrp: "",
        image: "",
        deliveryTime: "10 minutes",
      });
      alert("Product added successfully!");
    } catch (e) {
      alert(e.message || "Failed to add product");
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center p-10">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-green-600 border-r-transparent"></div>
          <p className="mt-2 text-sm text-gray-600">Verifying admin access...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100 px-4 py-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Admin Control Center</h1>
            <p className="text-sm text-gray-500 mt-1">Manage orders and catalog items</p>
          </div>

          <div className="flex gap-2 bg-gray-200 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab("orders")}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition ${
                activeTab === "orders" ? "bg-white text-gray-900 shadow-xs" : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Orders ({orders.length})
            </button>
            <button
              onClick={() => setActiveTab("products")}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition ${
                activeTab === "products" ? "bg-white text-gray-900 shadow-xs" : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Products ({products.length})
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-xl bg-red-50 p-4 text-sm text-red-700 border border-red-200">
            {error}
          </div>
        )}

        {/* Tab 1: Orders */}
        {activeTab === "orders" && (
          <section className="rounded-2xl bg-white p-6 shadow-sm border border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Customer Orders</h2>
            {orders.length === 0 ? (
              <p className="text-gray-500 py-6 text-center text-sm">No orders received yet.</p>
            ) : (
              <div className="divide-y divide-gray-100">
                {orders.map((order) => (
                  <div key={order._id} className="py-4 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-gray-900">
                          #{order._id.slice(-6).toUpperCase()}
                        </span>
                        <span className="text-xs text-gray-400">·</span>
                        <span className="text-sm text-gray-600">{order.user?.name || order.user?.email || "Guest"}</span>
                        <span className="text-xs text-gray-400">·</span>
                        <span className="text-sm font-bold text-green-700">₹{order.total}</span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {order.items?.map((i) => `${i.name} (${i.quantity})`).join(", ")}
                      </p>
                      {order.address && (
                        <p className="text-xs text-gray-400 mt-0.5">
                          {order.address.street}, {order.address.city} - {order.address.pincode}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-500 font-medium">Status:</span>
                      <select
                        value={order.status}
                        onChange={(e) => updateStatus(order._id, e.target.value)}
                        className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-800 shadow-xs focus:border-green-600 outline-none"
                      >
                        {statuses.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Tab 2: Products */}
        {activeTab === "products" && (
          <div className="space-y-6">
            {/* Add Product Form */}
            <section className="rounded-2xl bg-white p-6 shadow-sm border border-gray-200">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Add New Product</h2>
              <form onSubmit={addProduct} className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Product ID (Unique)</label>
                  <input
                    required
                    placeholder="e.g. dairy_50"
                    value={form.productId}
                    onChange={(e) => setForm({ ...form, productId: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-green-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Product Name</label>
                  <input
                    required
                    placeholder="e.g. Amul Milk"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-green-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Category</label>
                  <input
                    required
                    placeholder="e.g. Dairy, Bread & Eggs"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-green-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Quantity / Unit</label>
                  <input
                    required
                    placeholder="e.g. 500 ml or 1 kg"
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-green-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Selling Price (₹)</label>
                  <input
                    required
                    type="number"
                    min="0"
                    placeholder="34"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-green-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">MRP (Optional)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="40"
                    value={form.mrp}
                    onChange={(e) => setForm({ ...form, mrp: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-green-600"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Image URL / Path</label>
                  <input
                    required
                    placeholder="e.g. dairy/1001.png or https://..."
                    value={form.image}
                    onChange={(e) => setForm({ ...form, image: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-green-600"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    type="submit"
                    className="w-full rounded-lg bg-green-600 py-2.5 font-bold text-white shadow hover:bg-green-700 transition cursor-pointer text-sm"
                  >
                    + Add Product
                  </button>
                </div>
              </form>
            </section>

            {/* Product List */}
            <section className="rounded-2xl bg-white p-6 shadow-sm border border-gray-200">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Existing Catalog ({products.length})</h2>
              <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                {products.map((product) => (
                  <div
                    key={product._id}
                    className="flex items-center justify-between rounded-xl border border-gray-200 p-3 bg-gray-50"
                  >
                    <div className="min-w-0 pr-2">
                      <p className="font-semibold text-sm text-gray-900 truncate">{product.name}</p>
                      <p className="text-xs text-gray-500">
                        {product.category} · ₹{product.price}
                      </p>
                    </div>
                    <button
                      onClick={() => deleteProduct(product._id)}
                      className="rounded-lg bg-red-100 px-2.5 py-1 text-xs font-bold text-red-600 hover:bg-red-200 transition cursor-pointer shrink-0"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
