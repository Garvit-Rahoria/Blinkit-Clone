import Product from "../models/Product.js";

export async function getProducts(req, res, next) {
  try {
    const { category, search, page = 1, limit = 100 } = req.query;
    const filter = {};

    if (category) {
      filter.category = category;
    }

    if (search?.trim()) {
      const sanitized = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.name = { $regex: sanitized, $options: "i" };
    }

    const pageNumber = Math.max(Number(page) || 1, 1);
    const pageLimit = Math.min(Math.max(Number(limit) || 100, 1), 1000);

    const [products, total] = await Promise.all([
      Product.find(filter)
        .sort({ createdAt: 1 })
        .skip((pageNumber - 1) * pageLimit)
        .limit(pageLimit),
      Product.countDocuments(filter),
    ]);

    res.json({
      products,
      total,
      page: pageNumber,
      pages: Math.ceil(total / pageLimit),
    });
  } catch (error) {
    next(error);
  }
}

export async function getProductById(req, res, next) {
  try {
    const { productId } = req.params;
    const product = await Product.findOne({
      $or: [{ productId }, { _id: productId.match(/^[0-9a-fA-F]{24}$/) ? productId : null }],
    });

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json(product);
  } catch (error) {
    next(error);
  }
}

