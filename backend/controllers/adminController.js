import Product from "../models/Product.js";
import Order from "../models/Order.js";
import User from "../models/User.js";
import Category from "../models/Category.js";
import Coupon from "../models/Coupon.js";
import Rider from "../models/Rider.js";

const VALID_STATUSES = ["Placed", "Confirmed", "Preparing", "Out for Delivery", "Delivered", "Cancelled"];

export async function getDashboardStats(_req, res, next) {
  try {
    const [totalOrders, totalProducts, totalUsers, allOrders, recentOrders] = await Promise.all([
      Order.countDocuments(),
      Product.countDocuments(),
      User.countDocuments(),
      Order.find().select("total status createdAt").sort({ createdAt: -1 }),
      Order.find().populate("user", "name email").sort({ createdAt: -1 }).limit(6),
    ]);

    const totalRevenue = allOrders
      .filter((o) => o.status !== "Cancelled")
      .reduce((sum, o) => sum + (o.total || 0), 0);

    const pendingOrders = allOrders.filter((o) =>
      ["Placed", "Confirmed", "Preparing"].includes(o.status)
    ).length;

    const deliveredOrders = allOrders.filter((o) => o.status === "Delivered").length;

    res.json({
      totalRevenue,
      totalOrders,
      totalProducts,
      totalUsers,
      pendingOrders,
      deliveredOrders,
      recentOrders,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAdminOrders(_req, res, next) {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    next(error);
  }
}

export async function updateOrderStatus(req, res, next) {
  try {
    const { status } = req.body || {};
    if (!status || !VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        message: `Invalid status. Must be one of: ${VALID_STATUSES.join(", ")}`,
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    ).populate("user", "name email");

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.json(order);
  } catch (error) {
    next(error);
  }
}

export async function createProduct(req, res, next) {
  try {
    const { productId, name, category, quantity, price, image } = req.body || {};
    if (!productId || !name || !category || !quantity || price === undefined || !image) {
      return res.status(400).json({ message: "All product fields are required" });
    }

    if (await Product.exists({ productId: productId.trim() })) {
      return res.status(409).json({ message: "Product with this ID already exists" });
    }

    const product = await Product.create({
      ...req.body,
      productId: productId.trim(),
      name: name.trim(),
      price: Number(price),
      mrp: req.body.mrp ? Number(req.body.mrp) : null,
      discount: req.body.discount ? Number(req.body.discount) : null,
      inStock: req.body.inStock !== false,
    });

    res.status(201).json(product);
  } catch (error) {
    next(error);
  }
}

export async function updateProduct(req, res, next) {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json(product);
  } catch (error) {
    next(error);
  }
}

export async function deleteProduct(req, res, next) {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json({ message: "Product deleted successfully" });
  } catch (error) {
    next(error);
  }
}

export async function getAdminUsers(_req, res, next) {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    next(error);
  }
}

export async function updateUserRole(req, res, next) {
  try {
    const { role } = req.body || {};
    if (!["user", "admin"].includes(role)) {
      return res.status(400).json({ message: "Role must be 'user' or 'admin'" });
    }

    const targetUser = await User.findById(req.params.id);
    if (!targetUser) {
      return res.status(404).json({ message: "User not found" });
    }

    // Safety Safeguard: Never demote the primary super-admin or yourself accidentally
    const primaryAdminEmail = (process.env.ADMIN_EMAIL || "garvitrahoria2004@gmail.com").toLowerCase();
    if (targetUser.email?.toLowerCase() === primaryAdminEmail && role !== "admin") {
      return res.status(400).json({
        message: "Primary administrator account is protected and cannot be changed to Customer.",
      });
    }

    if (req.user && req.user._id.toString() === req.params.id && role !== "admin") {
      return res.status(400).json({
        message: "You cannot demote your own administrator account.",
      });
    }

    targetUser.role = role;
    await targetUser.save();
    res.json(targetUser);
  } catch (error) {
    next(error);
  }
}

export async function toggleUserBlock(req, res, next) {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    if (user.role === "admin") {
      return res.status(400).json({ message: "Cannot block an administrator account" });
    }
    user.isBlocked = !user.isBlocked;
    await user.save();
    res.json(user);
  } catch (error) {
    next(error);
  }
}

export async function deleteUser(req, res, next) {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    if (user.role === "admin") {
      return res.status(400).json({ message: "Cannot delete an administrator account" });
    }
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "User deleted successfully" });
  } catch (error) {
    next(error);
  }
}

export async function getAdminCategories(_req, res, next) {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.json(categories);
  } catch (error) {
    next(error);
  }
}

export async function createCategory(req, res, next) {
  try {
    const { name, slug } = req.body || {};
    if (!name?.trim()) {
      return res.status(400).json({ message: "Category name is required" });
    }
    const categorySlug = slug?.trim() || name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const category = await Category.create({ name: name.trim(), slug: categorySlug });
    res.status(201).json(category);
  } catch (error) {
    next(error);
  }
}

// --- COUPONS ---
export async function getAdminCoupons(_req, res, next) {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    res.json(coupons);
  } catch (error) {
    next(error);
  }
}

export async function createCoupon(req, res, next) {
  try {
    const {
      code,
      description,
      discountType = "flat",
      discountAmount,
      minOrderAmount = 0,
      maxDiscount = null,
      expiryDate = null,
      usageLimit = null,
    } = req.body || {};

    if (!code?.trim() || !discountAmount) {
      return res.status(400).json({ message: "Coupon code and discount amount are required" });
    }

    const cleanCode = code.toUpperCase().trim();
    if (await Coupon.exists({ code: cleanCode })) {
      return res.status(409).json({ message: "Coupon with this code already exists" });
    }

    const coupon = await Coupon.create({
      code: cleanCode,
      description: description?.trim() || "",
      discountType: ["percentage", "flat"].includes(discountType) ? discountType : "flat",
      discountAmount: Number(discountAmount),
      minOrderAmount: Number(minOrderAmount) || 0,
      maxDiscount: maxDiscount ? Number(maxDiscount) : null,
      expiryDate: expiryDate ? new Date(expiryDate) : null,
      usageLimit: usageLimit ? Number(usageLimit) : null,
      isActive: true,
    });

    res.status(201).json(coupon);
  } catch (error) {
    next(error);
  }
}

export async function toggleCouponStatus(req, res, next) {
  try {
    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) return res.status(404).json({ message: "Coupon not found" });
    coupon.isActive = !coupon.isActive;
    await coupon.save();
    res.json(coupon);
  } catch (error) {
    next(error);
  }
}

export async function deleteCoupon(req, res, next) {
  try {
    const coupon = await Coupon.findByIdAndDelete(req.params.id);
    if (!coupon) return res.status(404).json({ message: "Coupon not found" });
    res.json({ message: "Coupon deleted successfully" });
  } catch (error) {
    next(error);
  }
}

// --- RIDERS ---
export async function getAdminRiders(_req, res, next) {
  try {
    const riders = await Rider.find().sort({ createdAt: -1 });
    res.json(riders);
  } catch (error) {
    next(error);
  }
}

export async function createRider(req, res, next) {
  try {
    const { name, phone, vehicleNumber } = req.body || {};
    if (!name?.trim() || !phone?.trim()) {
      return res.status(400).json({ message: "Rider name and phone number are required" });
    }
    const rider = await Rider.create({
      name: name.trim(),
      phone: phone.trim(),
      vehicleNumber: vehicleNumber?.trim() || "Bike",
      status: "Available",
    });
    res.status(201).json(rider);
  } catch (error) {
    next(error);
  }
}

export async function updateRiderStatus(req, res, next) {
  try {
    const { status } = req.body || {};
    if (!["Available", "On Delivery", "Offline"].includes(status)) {
      return res.status(400).json({ message: "Invalid rider status" });
    }
    const rider = await Rider.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!rider) return res.status(404).json({ message: "Rider not found" });
    res.json(rider);
  } catch (error) {
    next(error);
  }
}

export async function deleteRider(req, res, next) {
  try {
    const rider = await Rider.findByIdAndDelete(req.params.id);
    if (!rider) return res.status(404).json({ message: "Rider not found" });
    res.json({ message: "Rider deleted successfully" });
  } catch (error) {
    next(error);
  }
}

export async function assignRiderToOrder(req, res, next) {
  try {
    const { riderId } = req.body || {};
    const rider = await Rider.findById(riderId);
    if (!rider) return res.status(404).json({ message: "Rider not found" });

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });

    order.assignedRider = {
      name: rider.name,
      phone: rider.phone,
      vehicleNumber: rider.vehicleNumber,
      riderId: rider._id,
    };

    if (["Placed", "Confirmed"].includes(order.status)) {
      order.status = "Preparing";
    }

    await order.save();
    rider.status = "On Delivery";
    await rider.save();

    res.json(order);
  } catch (error) {
    next(error);
  }
}
