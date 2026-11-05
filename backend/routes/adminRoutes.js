import { Router } from "express";
import {
  getDashboardStats,
  getAdminOrders,
  updateOrderStatus,
  createProduct,
  updateProduct,
  deleteProduct,
  getAdminUsers,
  updateUserRole,
  toggleUserBlock,
  deleteUser,
  getAdminCategories,
  createCategory,
  getAdminCoupons,
  createCoupon,
  toggleCouponStatus,
  deleteCoupon,
  getAdminRiders,
  createRider,
  updateRiderStatus,
  deleteRider,
  assignRiderToOrder,
} from "../controllers/adminController.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = Router();

router.use(protect, adminOnly);

router.get("/stats", getDashboardStats);
router.get("/orders", getAdminOrders);
router.patch("/orders/:id/status", updateOrderStatus);
router.patch("/orders/:id/assign-rider", assignRiderToOrder);
router.post("/products", createProduct);
router.patch("/products/:id", updateProduct);
router.delete("/products/:id", deleteProduct);
router.get("/users", getAdminUsers);
router.patch("/users/:id/role", updateUserRole);
router.patch("/users/:id/block", toggleUserBlock);
router.delete("/users/:id", deleteUser);
router.get("/categories", getAdminCategories);
router.post("/categories", createCategory);

// Coupons
router.get("/coupons", getAdminCoupons);
router.post("/coupons", createCoupon);
router.patch("/coupons/:id/toggle", toggleCouponStatus);
router.delete("/coupons/:id", deleteCoupon);

// Riders
router.get("/riders", getAdminRiders);
router.post("/riders", createRider);
router.patch("/riders/:id/status", updateRiderStatus);
router.delete("/riders/:id", deleteRider);

export default router;
