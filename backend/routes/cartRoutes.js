import { Router } from "express";
import { getCart, updateCart, clearCart } from "../controllers/cartController.js";
import { protect } from "../middleware/auth.js";

const router = Router();

router.use(protect);

router.get("/", getCart);
router.put("/", updateCart);
router.delete("/", clearCart);
router.post("/clear", clearCart);

export default router;
