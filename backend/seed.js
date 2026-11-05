import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import Product from "./models/Product.js";
import Category from "./models/Category.js";
import {
  Dairy,
  Candies,
  ColdDrinks,
  Munchies,
  Mouthfresheners,
} from "../src/data.js";

const categoryData = [
  { name: "Dairy, Bread & Eggs", slug: "dairy-bread-eggs", products: Dairy },
  { name: "Candies", slug: "candies", products: Candies },
  { name: "Cold & Drinks", slug: "cold-drinks", products: ColdDrinks },
  { name: "Munchies", slug: "munchies", products: Munchies },
  { name: "Mouthfresheners", slug: "mouthfresheners", products: Mouthfresheners },
];

try {
  await connectDB();
  await Promise.all([Product.deleteMany({}), Category.deleteMany({})]);

  await Category.insertMany(categoryData.map(({ name, slug }) => ({ name, slug })));
  const products = categoryData.flatMap(({ name, products: items }) =>
    items.map((product) => ({ ...product, category: name }))
  );
  await Product.insertMany(products);

  console.log(`Seeded ${categoryData.length} categories and ${products.length} products`);
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
