import Cart from "../models/Cart.js";
import Product from "../models/Product.js";

export async function getCart(req, res, next) {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate("items.product");
    res.json(cart || { items: [] });
  } catch (error) {
    next(error);
  }
}

export async function updateCart(req, res, next) {
  try {
    const requested = Array.isArray(req.body.items) ? req.body.items : [];
    if (requested.length === 0) {
      const emptyCart = await Cart.findOneAndUpdate(
        { user: req.user._id },
        { user: req.user._id, items: [] },
        { upsert: true, new: true }
      );
      return res.json(emptyCart);
    }

    const productIds = requested.map((item) => item.productId).filter(Boolean);
    const products = await Product.find({ productId: { $in: productIds } });
    const productMap = new Map(products.map((p) => [p.productId, p]));

    const items = [];
    for (const item of requested) {
      const product = productMap.get(item.productId);
      const qty = Math.floor(Number(item.quantity));
      if (product && product.inStock && qty > 0) {
        items.push({
          product: product._id,
          productId: product.productId,
          quantity: qty,
        });
      }
    }

    const cart = await Cart.findOneAndUpdate(
      { user: req.user._id },
      { user: req.user._id, items },
      { upsert: true, new: true }
    ).populate("items.product");

    res.json(cart);
  } catch (error) {
    next(error);
  }
}

export async function clearCart(req, res, next) {
  try {
    const cart = await Cart.findOneAndUpdate(
      { user: req.user._id },
      { user: req.user._id, items: [] },
      { upsert: true, new: true }
    );
    res.json({ message: "Cart cleared", cart });
  } catch (error) {
    next(error);
  }
}

