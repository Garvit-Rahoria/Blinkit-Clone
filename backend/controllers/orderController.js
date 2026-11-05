import Cart from "../models/Cart.js";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import Coupon from "../models/Coupon.js";
import { sendMail } from "../config/mailer.js";

export async function createOrder(req, res, next) {
  try {
    const {
      address,
      paymentMethod = "cod",
      items: bodyItems,
      couponCode,
      discount: clientDiscount = 0,
    } = req.body || {};

    if (!address?.street?.trim() || !address?.city?.trim() || !address?.pincode?.trim()) {
      return res.status(400).json({ message: "Street, city and pincode are required" });
    }

    const validPincode = /^[0-9]{6}$/.test(address.pincode.trim());
    if (!validPincode) {
      return res.status(400).json({ message: "Please enter a valid 6-digit pincode" });
    }

    if (address.phone && !/^[0-9]{10}$/.test(address.phone.trim())) {
      return res.status(400).json({ message: "Please enter a valid 10-digit mobile number" });
    }

    let items = [];

    // 1. Prioritize items sent directly from checkout cart (validated against DB)
    if (Array.isArray(bodyItems) && bodyItems.length > 0) {
      const requestedIds = bodyItems.map((i) => i.productId).filter(Boolean);
      const dbProducts = await Product.find({ productId: { $in: requestedIds } });
      const pMap = new Map(dbProducts.map((p) => [p.productId, p]));

      for (const item of bodyItems) {
        const prod = pMap.get(item.productId);
        const qty = Math.max(1, Number(item.cartQuantity || item.quantity) || 1);
        if (prod) {
          items.push({
            product: prod._id,
            productId: prod.productId,
            name: prod.name,
            price: Number(prod.price) || 0,
            quantity: qty,
          });
        }
      }
    }

    // 2. Fallback to user's cart in DB if not provided in body
    let cart = null;
    if (!items.length) {
      cart = await Cart.findOne({ user: req.user._id }).populate("items.product");
      if (cart?.items?.length) {
        items = cart.items
          .filter((item) => item.product)
          .map(({ product, productId, quantity }) => ({
            product: product._id,
            productId: productId || product.productId,
            name: product.name,
            price: Number(product.price) || 0,
            quantity: Math.max(1, Number(quantity) || 1),
          }));
      }
    }

    if (!items.length) {
      return res.status(400).json({
        message: "Your cart is empty. Please add items to your cart before checking out.",
      });
    }

    const subtotal = Math.max(
      0,
      items.reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 1), 0)
    );
    const discount = Math.max(0, Math.min(subtotal, Number(clientDiscount) || 0));
    const total = Math.max(0, subtotal - discount);

    const order = await Order.create({
      user: req.user._id,
      items,
      address: {
        label: address.label || "Home",
        street: address.street.trim(),
        city: address.city.trim(),
        pincode: address.pincode.trim(),
        phone: address.phone?.trim() || "",
      },
      total,
      couponCode: couponCode ? couponCode.toUpperCase().trim() : null,
      discount,
      paymentMethod: ["cod", "online", "razorpay"].includes(paymentMethod) ? paymentMethod : "cod",
      status: "Placed",
    });

    if (couponCode) {
      Coupon.findOneAndUpdate(
        { code: couponCode.toUpperCase().trim() },
        { $inc: { usedCount: 1 } }
      ).catch(console.error);
    }

    // Clear user's cart in DB safely
    Cart.findOneAndUpdate(
      { user: req.user._id },
      { user: req.user._id, items: [] },
      { upsert: true }
    ).catch(console.error);

    // Send confirmation email asynchronously in background (fail-safe, detached)
    if (req.user?.email) {
      setTimeout(() => {
        sendMail({
          to: req.user.email,
          subject: `🛒 Blinkit Order Confirmed #${order._id.toString().slice(-6).toUpperCase()}`,
          html: `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 520px; margin: 0 auto; background: #ffffff; border-radius: 18px; overflow: hidden; border: 1px solid #e5e7eb; box-shadow: 0 4px 12px rgba(0,0,0,0.06);">
              <div style="background: #0c831f; padding: 24px; text-align: center;">
                <h1 style="color: #facc15; margin: 0; font-size: 28px; font-weight: 900;">blink<span style="color: #ffffff;">it</span></h1>
                <p style="color: #d1fae5; margin: 4px 0 0 0; font-size: 12px; font-weight: 600;">Order Confirmed · 10-Minute Delivery</p>
              </div>
              <div style="padding: 24px;">
                <h2 style="color: #111827; font-size: 20px; font-weight: 800; margin: 0 0 8px 0;">Thank you for your order! 🚀</h2>
                <p style="color: #4b5563; font-size: 13px; margin: 0 0 20px 0;">Our delivery partner is packing your fresh items. You can track your order status in real-time.</p>
                <div style="background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 12px; padding: 16px; font-size: 13px; line-height: 1.8;">
                  <div><strong>Order ID:</strong> #${order._id.toString().slice(-6).toUpperCase()}</div>
                  <div><strong>Total Amount:</strong> ₹${order.total}</div>
                  <div><strong>Payment Method:</strong> ${order.paymentMethod?.toUpperCase()}</div>
                  <div><strong>Delivery To:</strong> ${order.address?.street}, ${order.address?.city} - ${order.address?.pincode}</div>
                  <div><strong>Status:</strong> <span style="color: #0c831f; font-weight: bold;">${order.status}</span></div>
                </div>
              </div>
              <div style="background: #f9fafb; border-top: 1px solid #f3f4f6; padding: 14px; text-align: center; color: #9ca3af; font-size: 11px;">
                Blinkit Commerce Pvt. Ltd. · 10-Minute Grocery Delivery
              </div>
            </div>
          `,
        }).catch((err) => console.warn("Email notification skipped:", err.message));
      }, 0);
    }

    res.status(201).json(order);
  } catch (error) {
    next(error);
  }
}

export async function getMyOrders(req, res, next) {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    next(error);
  }
}

export async function getOrderById(req, res, next) {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }
    res.json(order);
  } catch (error) {
    next(error);
  }
}

export async function cancelOrder(req, res, next) {
  try {
    const order = await Order.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user._id,
        status: { $in: ["Placed", "Confirmed"] },
      },
      { status: "Cancelled" },
      { new: true }
    );

    if (!order) {
      return res.status(400).json({ message: "Order cannot be cancelled at this stage" });
    }

    res.json(order);
  } catch (error) {
    next(error);
  }
}

export async function validateCoupon(req, res, next) {
  try {
    const { code, cartTotal } = req.body || {};
    if (!code?.trim()) {
      return res.status(400).json({ message: "Coupon code is required" });
    }

    const cleanCode = code.toUpperCase().trim();
    const coupon = await Coupon.findOne({ code: cleanCode, isActive: true });

    if (!coupon) {
      return res.status(404).json({ message: "Invalid or inactive coupon code" });
    }

    if (coupon.expiryDate && new Date(coupon.expiryDate) < new Date()) {
      return res.status(400).json({ message: "This coupon code has expired" });
    }

    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
      return res.status(400).json({ message: "Coupon usage limit has been reached" });
    }

    const subtotal = Number(cartTotal) || 0;
    if (subtotal < coupon.minOrderAmount) {
      return res.status(400).json({
        message: `Minimum order amount of ₹${coupon.minOrderAmount} required for coupon "${coupon.code}"`,
      });
    }

    let discount = 0;
    if (coupon.discountType === "percentage") {
      discount = (subtotal * coupon.discountAmount) / 100;
      if (coupon.maxDiscount) {
        discount = Math.min(discount, coupon.maxDiscount);
      }
    } else {
      discount = coupon.discountAmount;
    }

    discount = Math.min(subtotal, Math.round(discount));

    res.json({
      valid: true,
      code: coupon.code,
      discount,
      finalTotal: Math.max(0, subtotal - discount),
      message: `Coupon "${coupon.code}" applied! You saved ₹${discount}`,
    });
  } catch (error) {
    next(error);
  }
}
