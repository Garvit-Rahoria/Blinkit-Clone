import React, { useState, useEffect } from "react";
import LoadingBar from "react-top-loading-bar";
import Header from "./Components/Header";
import CategoryOne from "./Components/CategoryOne";
import Banner from "./Components/Banner";
import { apiRequest } from "./api";
import HorizontalSlider from "./Components/ButtonSlider";
import Footer from "./Components/Footer";
import { Route, Routes, useLocation } from "react-router-dom";
import CartPage from "./Components/Cart";
import ProductDetail from "./Components/ProductDetail";
import PreLoader from "./Components/PreLoader";
import Login from "./Components/Login";
import Register from "./Components/Register";
import ForgotPassword from "./Components/ForgotPassword";
import Checkout from "./Components/Checkout";
import Orders from "./Components/Orders";
import AdminLayout from "./admin/AdminLayout";
import AdminLogin from "./admin/AdminLogin";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function App() {
  const [categories, setCategories] = useState([]);
  const [productsError, setProductsError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(true);

  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith("/admin");

  useEffect(() => {
    let isMounted = true;
    const fetchData = async () => {
      try {
        const [productResponse, categoryResponse] = await Promise.all([
          apiRequest("/products?limit=1000"),
          apiRequest("/categories"),
        ]);
        if (isMounted) {
          setCategories(
            categoryResponse.map((category) => ({
              title: category.name,
              data: productResponse.products.filter(
                (product) => product.category === category.name
              ),
            }))
          );
        }
      } catch (error) {
        if (isMounted) {
          setProductsError(error.message || "Failed to load products");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchData();

    // Fallback safety timer so preloader never hangs indefinitely
    const timer = setTimeout(() => {
      if (isMounted) setLoading(false);
    }, 1500);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    setProgress(35);
    const timer = setTimeout(() => {
      setProgress(100);
    }, 250);
    return () => clearTimeout(timer);
  }, [location.pathname]);

  if (loading && !isAdminRoute) {
    return <PreLoader />;
  }

  // Filter categories by selectedCategory and search
  const visibleCategories = categories
    .filter((cat) =>
      selectedCategory ? cat.title.toLowerCase().includes(selectedCategory.toLowerCase()) : true
    )
    .map((cat) => ({
      ...cat,
      matchingProducts: cat.data.filter((product) =>
        product.name.toLowerCase().includes(searchQuery.toLowerCase())
      ),
    }))
    .filter((cat) => cat.matchingProducts.length > 0);

  const totalMatchingProducts = visibleCategories.reduce(
    (sum, cat) => sum + cat.matchingProducts.length,
    0
  );

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 text-gray-800">
      <ToastContainer
        position="top-right"
        autoClose={2200}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="colored"
      />
      <LoadingBar
        color="#16a34a"
        height={3}
        progress={progress}
        onLoaderFinished={() => setProgress(0)}
      />

      {/* Show Customer Store Header only when NOT on Admin routes */}
      {!isAdminRoute && <Header onSearch={setSearchQuery} />}

      <div className="flex-1">
        <Routes>
          <Route
            path="/"
            element={
              <>
                <Banner />
                <CategoryOne
                  selectedCategory={selectedCategory}
                  onSelectCategory={setSelectedCategory}
                />

                {productsError && (
                  <div className="mx-auto max-w-4xl px-4 py-8 text-center">
                    <div className="rounded-xl bg-red-50 p-6 border border-red-200">
                      <p className="text-red-700 font-semibold mb-2">Backend Connection Issue</p>
                      <p className="text-sm text-gray-600 mb-3">{productsError}</p>
                      <p className="text-xs text-gray-500">
                        Please ensure the backend server is running with <code>cd backend; npm run dev</code>
                      </p>
                    </div>
                  </div>
                )}

                {/* Search / Category active filter status banner */}
                {(searchQuery || selectedCategory) && (
                  <div className="mx-auto max-w-7xl px-4 pt-4 flex items-center justify-between">
                    <p className="text-sm text-gray-600">
                      Showing results for{" "}
                      {searchQuery && <span className="font-bold text-gray-900">"{searchQuery}"</span>}
                      {searchQuery && selectedCategory && " in "}
                      {selectedCategory && (
                        <span className="font-bold text-green-700">{selectedCategory}</span>
                      )}
                      {" "}({totalMatchingProducts} found)
                    </p>
                    <button
                      onClick={() => {
                        setSearchQuery("");
                        setSelectedCategory(null);
                      }}
                      className="text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                    >
                      Clear Filters
                    </button>
                  </div>
                )}

                {/* Empty State when search has 0 products */}
                {!loading && visibleCategories.length === 0 && !productsError && (
                  <div className="mx-auto max-w-md px-4 py-16 text-center">
                    <p className="text-4xl mb-3">🔍</p>
                    <h3 className="text-lg font-bold text-gray-800">No products found</h3>
                    <p className="text-sm text-gray-500 mt-1">
                      We couldn't find any items matching your criteria. Try searching for something else.
                    </p>
                    <button
                      onClick={() => {
                        setSearchQuery("");
                        setSelectedCategory(null);
                      }}
                      className="mt-4 rounded-xl bg-green-600 px-5 py-2 text-sm font-semibold text-white shadow hover:bg-green-700 cursor-pointer"
                    >
                      Browse All Products
                    </button>
                  </div>
                )}

                {/* Category Sliders */}
                {visibleCategories.map((cat, index) => (
                  <HorizontalSlider
                    key={cat.title || index}
                    products={cat.matchingProducts}
                    title={cat.title}
                  />
                ))}

                <Footer />
              </>
            }
          />

          <Route path="/cart" element={<CartPage />} />
          <Route path="/product/:productId" element={<ProductDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/orders" element={<Orders />} />

          {/* Dedicated Professional Admin Routes */}
          <Route path="/admin" element={<AdminLayout />} />
          <Route path="/admin/login" element={<AdminLogin />} />
        </Routes>
      </div>
    </div>
  );
}

export default App;
