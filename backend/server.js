import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDB } from "./config/db.js";
import productRoutes from "./routes/productRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

const app = express();
const port = process.env.PORT || 5000;

app.use(
  cors({
    origin: true, // Automatically allows localhost, 127.0.0.1 and network IPs
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.text({ type: ["text/*", "application/*"] }));

// Safeguard middleware: Ensure req.body is always an object
app.use((req, _res, next) => {
  if (typeof req.body === "string" && req.body.trim().startsWith("{")) {
    try {
      req.body = JSON.parse(req.body);
    } catch {
      // ignore parse error
    }
  }
  if (!req.body || typeof req.body !== "object") {
    req.body = {};
  }
  next();
});

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin", adminRoutes);

app.use((_req, res) => res.status(404).json({ message: "Route not found" }));
app.use((error, _req, res, _next) => {
  console.error("SERVER ERROR:", error);

  if (error.name === "ValidationError") {
    const messages = Object.values(error.errors).map((e) => e.message);
    return res.status(400).json({ message: messages.join(", ") || "Validation failed" });
  }

  if (error.code === 11000) {
    return res.status(409).json({ message: "Duplicate record already exists" });
  }

  if (error.name === "CastError") {
    return res.status(400).json({ message: `Invalid ${error.path}: ${error.value}` });
  }

  const statusCode = error.statusCode || error.status || 500;
  res.status(statusCode).json({ message: error.message || "Internal server error" });
});

connectDB()
  .then(() =>
    app.listen(port, "0.0.0.0", () => {
      console.log(`API running locally on http://localhost:${port}`);
      console.log(`API running on Network at http://192.168.29.117:${port}`);
    })
  )
  .catch((error) => {
    console.error(`Database connection failed: ${error.message}`);
    process.exit(1);
  });
