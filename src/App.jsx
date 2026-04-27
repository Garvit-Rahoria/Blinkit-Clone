import React, { useState, useEffect } from 'react'
import Header from './Components/Header'
import CategoryOne from './Components/CategoryOne'
import Banner from './Components/Banner'
import { Dairy, Munchies,ColdDrinks,Candies,Mouthfresheners } from './data'
import HorizontalSlider from "./Components/ButtonSlider";
import Footer from './Components/Footer'

function App() {

  const [categories, setCategories] = useState([]);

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

  return (
    <>
      <Header />
      <Banner />
      <CategoryOne />

      {
        categories.map((cat, index) => (
          <HorizontalSlider
            key={index}
            products={cat.data}
            title={cat.title}
          />
        ))
      }

      <Footer/>
    </>
  )
}

export default App