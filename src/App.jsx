import React, { useState, useEffect } from "react";
import LoadingBar from "react-top-loading-bar";
import Header from "./Components/Header";
import CategoryOne from "./Components/CategoryOne";
import Banner from "./Components/Banner";
import {
  Dairy,
  Munchies,
  ColdDrinks,
  Candies,
  Mouthfresheners,
} from "./data";
import HorizontalSlider from "./Components/ButtonSlider";
import Footer from "./Components/Footer";
import { Route, Routes, useLocation } from "react-router-dom";
import CartPage from "./Components/Cart";
import ProductDetail from "./Components/ProductDetail";
import PreLoader from "./Components/PreLoader"; // 👈 Import
import Login from "./Components/Login";

function App() {
  const [categories, setCategories] = useState([]);
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(true); // 👈 New State

  const location = useLocation();

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1800);

    return () => clearTimeout(timer);
  }, []);

  const getAllProducts = async () => {
    return Promise.resolve([
      { title: "Dairy, Bread & Eggs", data: Dairy },
      { title: "Candies", data: Candies },
      { title: "Cold & Drinks", data: ColdDrinks },
      { title: "Munchies", data: Munchies },
      { title: "Mouthfresheners", data: Mouthfresheners },
    ]);
  };

  useEffect(() => {
    const fetchData = async () => {
      const res = await getAllProducts();
      setCategories(res);
    };
    fetchData();
  }, []);

  useEffect(() => {
    setProgress(35);

    const timer = setTimeout(() => {
      setProgress(100);
    }, 250);

    return () => clearTimeout(timer);
  }, [location.pathname]);

  // 👇 PreLoader
  if (loading) {
    return <PreLoader />;
  }

  return (
    <>
      <LoadingBar
        color="#16a34a"
        height={3}
        progress={progress}
        onLoaderFinished={() => setProgress(0)}
      />

      <Header />

      <Routes>
        <Route
          path="/"
          element={
            <>
              <Banner />
              <CategoryOne />

              {categories.map((cat, index) => (
                <HorizontalSlider
                  key={index}
                  products={cat.data}
                  title={cat.title}
                />
              ))}

              <Footer />
            </>
          }
        />

        <Route path="/cart" element={<CartPage />} />
        <Route path="/product/:productId" element={<ProductDetail />} />
        <Route path="/login" element={<Login/>}/>
      </Routes>
    </>
  );
}

export default App;
