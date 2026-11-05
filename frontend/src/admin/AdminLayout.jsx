import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../api";
import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";
import AdminDashboard from "./AdminDashboard";
import AdminOrders from "./AdminOrders";
import AdminProducts from "./AdminProducts";
import AdminCategories from "./AdminCategories";
import AdminUsers from "./AdminUsers";
import AdminCoupons from "./AdminCoupons";
import AdminRiders from "./AdminRiders";
import { toast } from "react-toastify";
import Swal from "sweetalert2";

export default function AdminLayout() {
  const navigate = useNavigate();
  const { token, user, isAuthenticated, isAdmin, authLoading } = useAuth();

  const [activeTab, setActiveTab] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [users, setUsers] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [riders, setRiders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const activeToken = token || localStorage.getItem("blinkitToken");
  const authHeader = { headers: { Authorization: `Bearer ${activeToken}` } };

  // Fetch admin data on mount
  useEffect(() => {
    if (authLoading) return;

    if (!activeToken) {
      navigate("/admin/login");
      return;
    }

    if (user && user.role !== "admin") {
      setError("Unauthorized: Administrator permissions required.");
      setLoading(false);
      return;
    }

    setLoading(true);
    Promise.all([
      apiRequest("/admin/stats", authHeader).catch(() => null),
      apiRequest("/admin/orders", authHeader).catch(() => []),
      apiRequest("/products?limit=1000").catch(() => ({ products: [] })),
      apiRequest("/admin/categories", authHeader).catch(() => []),
      apiRequest("/admin/users", authHeader).catch(() => []),
      apiRequest("/admin/coupons", authHeader).catch(() => []),
      apiRequest("/admin/riders", authHeader).catch(() => []),
    ])
      .then(([statsData, ordersData, productsData, categoriesData, usersData, couponsData, ridersData]) => {
        setStats(statsData);
        setOrders(Array.isArray(ordersData) ? ordersData : []);
        setProducts(productsData.products || []);
        setCategories(Array.isArray(categoriesData) ? categoriesData : []);
        setUsers(Array.isArray(usersData) ? usersData : []);
        setCoupons(Array.isArray(couponsData) ? couponsData : []);
        setRiders(Array.isArray(ridersData) ? ridersData : []);
      })
      .catch((err) => setError(err.message || "Failed to load admin resources"))
      .finally(() => setLoading(false));
  }, [activeToken, user, authLoading, navigate]);

  // Order status update handler
  async function handleUpdateOrderStatus(id, status) {
    try {
      const currentToken = token || localStorage.getItem("blinkitToken");
      const updated = await apiRequest(`/admin/orders/${id}/status`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${currentToken}` },
        body: JSON.stringify({ status }),
      });
      setOrders((prev) => prev.map((o) => (o._id === id ? { ...o, ...updated } : o)));
      toast.success(`Order #${id.slice(-6).toUpperCase()} status updated to "${status}"`);
    } catch (err) {
      toast.error(err.message || "Failed to update order status");
    }
  }

  // Assign rider to order handler
  async function handleAssignRider(orderId, riderId) {
    try {
      const currentToken = token || localStorage.getItem("blinkitToken");
      const updatedOrder = await apiRequest(`/admin/orders/${orderId}/assign-rider`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${currentToken}` },
        body: JSON.stringify({ riderId }),
      });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? updatedOrder : o)));
      setRiders((prev) =>
        prev.map((r) => (r._id === riderId ? { ...r, status: "On Delivery" } : r))
      );
      toast.success(
        `🛵 Rider assigned to Order #${orderId.slice(-6).toUpperCase()} successfully!`
      );
    } catch (err) {
      toast.error(err.message || "Failed to assign rider to order");
    }
  }

  // Product handlers
  async function handleAddProduct(productPayload) {
    try {
      const currentToken = token || localStorage.getItem("blinkitToken");
      const product = await apiRequest("/admin/products", {
        method: "POST",
        headers: { Authorization: `Bearer ${currentToken}` },
        body: JSON.stringify(productPayload),
      });
      setProducts((prev) => [product, ...prev]);
      toast.success(`✅ Product "${product.name}" added to catalog!`);
    } catch (err) {
      toast.error(err.message || "Failed to add product");
      throw err;
    }
  }

  async function handleDeleteProduct(id) {
    const product = products.find((p) => p._id === id);
    const result = await Swal.fire({
      title: "Delete Product?",
      html: `Are you sure you want to delete <b>"${product?.name || "this product"}"</b>?<br><span style="font-size: 13px; color: #64748b;">This product will be permanently removed from the catalog.</span>`,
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
      const currentToken = token || localStorage.getItem("blinkitToken");
      await apiRequest(`/admin/products/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${currentToken}` },
      });
      setProducts((prev) => prev.filter((p) => p._id !== id));
      Swal.fire({
        icon: "success",
        title: "Product Deleted!",
        text: `"${product?.name || "Product"}" has been deleted successfully.`,
        timer: 1600,
        showConfirmButton: false,
      });
      toast.success("Product deleted successfully");
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Failed to Delete",
        text: err.message || "Failed to delete product",
      });
      toast.error(err.message || "Failed to delete product");
    }
  }

  async function handleUpdateProduct(id, updatedPayload) {
    try {
      const currentToken = token || localStorage.getItem("blinkitToken");
      const updated = await apiRequest(`/admin/products/${id}`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${currentToken}` },
        body: JSON.stringify(updatedPayload),
      });
      setProducts((prev) => prev.map((p) => (p._id === id ? updated : p)));
      toast.success(`Product "${updated.name}" updated successfully!`);
    } catch (err) {
      toast.error(err.message || "Failed to update product");
      throw err;
    }
  }

  // User handlers
  async function handleUpdateUserRole(userId, role) {
    const targetUser = users.find((u) => u._id === userId);
    const result = await Swal.fire({
      title: "Change User Role?",
      html: `Are you sure you want to change the role of <b>"${targetUser?.name || targetUser?.email || "User"}"</b> to <b>${role.toUpperCase()}</b>?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: role === "admin" ? "#d97706" : "#64748b",
      confirmButtonText: `Yes, Make ${role === "admin" ? "Admin" : "Customer"}`,
      cancelButtonText: "Cancel",
      reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    try {
      const currentToken = token || localStorage.getItem("blinkitToken");
      const updated = await apiRequest(`/admin/users/${userId}/role`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${currentToken}` },
        body: JSON.stringify({ role }),
      });
      setUsers((prev) => prev.map((u) => (u._id === userId ? { ...u, role: updated.role } : u)));
      Swal.fire({
        icon: "success",
        title: "Role Updated!",
        text: `Role changed to ${role.toUpperCase()} successfully.`,
        timer: 1500,
        showConfirmButton: false,
      });
      toast.success(`User role changed to ${role.toUpperCase()}`);
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Action Restricted",
        text: err.message || "Failed to change user role",
      });
      toast.error(err.message || "Failed to change user role");
    }
  }

  async function handleToggleUserBlock(userId) {
    try {
      const currentToken = token || localStorage.getItem("blinkitToken");
      const updated = await apiRequest(`/admin/users/${userId}/block`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${currentToken}` },
      });
      setUsers((prev) => prev.map((u) => (u._id === userId ? { ...u, isBlocked: updated.isBlocked } : u)));
      toast.success(`User account ${updated.isBlocked ? "Blocked" : "Unblocked"} successfully`);
    } catch (err) {
      toast.error(err.message || "Failed to update user block status");
    }
  }

  async function handleDeleteUser(userId) {
    const targetUser = users.find((u) => u._id === userId);
    const result = await Swal.fire({
      title: "Delete User Account?",
      html: `Are you sure you want to permanently delete user <b>"${targetUser?.name || targetUser?.email || "this user"}"</b>?<br><span style="font-size: 13px; color: #dc2626;">This user's login access will be permanently revoked.</span>`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#64748b",
      confirmButtonText: "Yes, Delete User",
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
      const currentToken = token || localStorage.getItem("blinkitToken");
      await apiRequest(`/admin/users/${userId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${currentToken}` },
      });
      setUsers((prev) => prev.filter((u) => u._id !== userId));
      Swal.fire({
        icon: "success",
        title: "User Deleted!",
        text: "User account has been permanently removed.",
        timer: 1600,
        showConfirmButton: false,
      });
      toast.success("User account deleted successfully");
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Deletion Failed",
        text: err.message || "Failed to delete user",
      });
      toast.error(err.message || "Failed to delete user");
    }
  }

  // Category handler
  async function handleAddCategory(categoryPayload) {
    try {
      const currentToken = token || localStorage.getItem("blinkitToken");
      const category = await apiRequest("/admin/categories", {
        method: "POST",
        headers: { Authorization: `Bearer ${currentToken}` },
        body: JSON.stringify(categoryPayload),
      });
      setCategories((prev) => [...prev, category]);
      toast.success(`Category "${category.name}" created!`);
    } catch (err) {
      toast.error(err.message || "Failed to create category");
      throw err;
    }
  }

  // Coupon handlers
  async function handleAddCoupon(couponPayload) {
    try {
      const currentToken = token || localStorage.getItem("blinkitToken");
      const coupon = await apiRequest("/admin/coupons", {
        method: "POST",
        headers: { Authorization: `Bearer ${currentToken}` },
        body: JSON.stringify(couponPayload),
      });
      setCoupons((prev) => [coupon, ...prev]);
      toast.success(`🎉 Coupon "${coupon.code}" launched successfully!`);
    } catch (err) {
      toast.error(err.message || "Failed to create coupon");
      throw err;
    }
  }

  async function handleToggleCoupon(couponId) {
    try {
      const currentToken = token || localStorage.getItem("blinkitToken");
      const updated = await apiRequest(`/admin/coupons/${couponId}/toggle`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${currentToken}` },
      });
      setCoupons((prev) => prev.map((c) => (c._id === couponId ? updated : c)));
      toast.success(`Coupon status updated to ${updated.isActive ? "ACTIVE" : "INACTIVE"}`);
    } catch (err) {
      toast.error(err.message || "Failed to toggle coupon status");
    }
  }

  async function handleDeleteCoupon(couponId) {
    const coupon = coupons.find((c) => c._id === couponId);
    const result = await Swal.fire({
      title: "Delete Coupon?",
      html: `Are you sure you want to delete coupon code <b>"${coupon?.code || "this coupon"}"</b>?<br><span style="font-size: 13px; color: #64748b;">Customers will no longer be able to apply this discount.</span>`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#64748b",
      confirmButtonText: "Yes, Delete Coupon",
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
      const currentToken = token || localStorage.getItem("blinkitToken");
      await apiRequest(`/admin/coupons/${couponId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${currentToken}` },
      });
      setCoupons((prev) => prev.filter((c) => c._id !== couponId));
      Swal.fire({
        icon: "success",
        title: "Coupon Deleted!",
        text: `Coupon "${coupon?.code || ""}" deleted successfully.`,
        timer: 1600,
        showConfirmButton: false,
      });
      toast.success("Coupon deleted successfully");
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Deletion Failed",
        text: err.message || "Failed to delete coupon",
      });
      toast.error(err.message || "Failed to delete coupon");
    }
  }

  // Rider handlers
  async function handleAddRider(riderPayload) {
    try {
      const currentToken = token || localStorage.getItem("blinkitToken");
      const rider = await apiRequest("/admin/riders", {
        method: "POST",
        headers: { Authorization: `Bearer ${currentToken}` },
        body: JSON.stringify(riderPayload),
      });
      setRiders((prev) => [rider, ...prev]);
      toast.success(`🛵 Delivery partner "${rider.name}" added to fleet!`);
    } catch (err) {
      toast.error(err.message || "Failed to add delivery partner");
      throw err;
    }
  }

  async function handleUpdateRiderStatus(riderId, status) {
    try {
      const currentToken = token || localStorage.getItem("blinkitToken");
      const updated = await apiRequest(`/admin/riders/${riderId}/status`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${currentToken}` },
        body: JSON.stringify({ status }),
      });
      setRiders((prev) => prev.map((r) => (r._id === riderId ? updated : r)));
      toast.success(`Rider status set to "${status}"`);
    } catch (err) {
      toast.error(err.message || "Failed to update rider status");
    }
  }

  async function handleDeleteRider(riderId) {
    const rider = riders.find((r) => r._id === riderId);
    const result = await Swal.fire({
      title: "Remove Delivery Partner?",
      html: `Are you sure you want to remove <b>"${rider?.name || "this delivery partner"}"</b> from the active fleet?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#64748b",
      confirmButtonText: "Yes, Remove Partner",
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
      const currentToken = token || localStorage.getItem("blinkitToken");
      await apiRequest(`/admin/riders/${riderId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${currentToken}` },
      });
      setRiders((prev) => prev.filter((r) => r._id !== riderId));
      Swal.fire({
        icon: "success",
        title: "Partner Removed!",
        text: `Delivery partner "${rider?.name || ""}" removed from fleet.`,
        timer: 1600,
        showConfirmButton: false,
      });
      toast.success("Delivery partner removed from fleet");
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Removal Failed",
        text: err.message || "Failed to remove rider",
      });
      toast.error(err.message || "Failed to remove rider");
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6 text-white">
        <div className="text-center">
          <div className="inline-block h-9 w-9 animate-spin rounded-full border-4 border-green-500 border-r-transparent"></div>
          <p className="mt-3 text-sm font-semibold text-slate-300">
            Initializing Blinkit Admin Operations...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6 text-white">
        <div className="max-w-md w-full bg-slate-800 border border-slate-700 rounded-3xl p-8 text-center shadow-2xl">
          <p className="text-4xl mb-3">🛡️</p>
          <h2 className="text-xl font-bold text-red-400 mb-2">Access Denied</h2>
          <p className="text-xs text-slate-300 mb-6">{error}</p>
          <div className="flex gap-3">
            <button
              onClick={() => navigate("/admin/login")}
              className="flex-1 rounded-xl bg-green-600 hover:bg-green-500 py-2.5 text-xs font-bold transition cursor-pointer"
            >
              Sign In as Admin
            </button>
            <button
              onClick={() => navigate("/")}
              className="flex-1 rounded-xl bg-slate-700 hover:bg-slate-600 py-2.5 text-xs font-bold transition cursor-pointer"
            >
              Back to Store
            </button>
          </div>
        </div>
      </div>
    );
  }

  const pendingOrdersCount = orders.filter((o) =>
    ["Placed", "Confirmed", "Preparing"].includes(o.status)
  ).length;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Fixed Left Sidebar */}
      <AdminSidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        ordersCount={orders.length}
        pendingOrdersCount={pendingOrdersCount}
      />

      {/* Main Right Viewport Area (offset by sidebar width on lg screens) */}
      <div className="lg:pl-64 flex flex-col flex-1 min-h-screen">
        {/* Top Header */}
        <AdminHeader
          activeTab={activeTab}
          setSidebarOpen={setSidebarOpen}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
        />

        {/* Dynamic Content Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {activeTab === "dashboard" && (
            <AdminDashboard
              stats={stats}
              orders={orders}
              products={products}
              users={users}
              setActiveTab={setActiveTab}
              onUpdateOrderStatus={handleUpdateOrderStatus}
            />
          )}

          {activeTab === "orders" && (
            <AdminOrders
              orders={orders}
              riders={riders}
              onUpdateStatus={handleUpdateOrderStatus}
              onAssignRider={handleAssignRider}
              searchQuery={searchQuery}
            />
          )}

          {activeTab === "products" && (
            <AdminProducts
              products={products}
              categories={categories}
              onAddProduct={handleAddProduct}
              onUpdateProduct={handleUpdateProduct}
              onDeleteProduct={handleDeleteProduct}
              searchQuery={searchQuery}
            />
          )}

          {activeTab === "categories" && (
            <AdminCategories
              categories={categories}
              products={products}
              onAddCategory={handleAddCategory}
            />
          )}

          {activeTab === "users" && (
            <AdminUsers
              orders={orders}
              users={users}
              onUpdateRole={handleUpdateUserRole}
              onToggleBlock={handleToggleUserBlock}
              onDeleteUser={handleDeleteUser}
              searchQuery={searchQuery}
            />
          )}

          {activeTab === "coupons" && (
            <AdminCoupons
              coupons={coupons}
              onAddCoupon={handleAddCoupon}
              onToggleStatus={handleToggleCoupon}
              onDeleteCoupon={handleDeleteCoupon}
            />
          )}

          {activeTab === "riders" && (
            <AdminRiders
              riders={riders}
              onAddRider={handleAddRider}
              onUpdateStatus={handleUpdateRiderStatus}
              onDeleteRider={handleDeleteRider}
            />
          )}
        </main>
      </div>
    </div>
  );
}
