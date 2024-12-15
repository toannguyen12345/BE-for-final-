const Cart = require("../models/Cart.model");
const Product = require("../models/Product.model");
const path = require("path");
const fs = require("fs");
const appRoot = require("app-root-path");

const resolveImagePath = (folder, filename) =>
  path.join(appRoot.path, "uploads", folder, filename);

const listCart = async (req, res) => {
  try {
    const id = req.params.id;
    const cartList = await Cart.find({ user: id }).populate("product");
    const updatedCarts = cartList
      .filter((item) => item.product)
      .map((item) => {
        const productObj = item.product.toObject();
        if (productObj.IMG) {
          const imagePath = resolveImagePath("products", productObj.IMG);
          productObj.IMG = fs.existsSync(imagePath)
            ? `/uploads/products/${productObj.IMG}`
            : null;
        }
        return {
          ...item.toObject(),
          product: productObj,
        };
      });

    res.status(200).json(updatedCarts);
  } catch (error) {
    console.error("Error listing carts:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

const addCart = async (req, res) => {
  try {
    const { product: productId, quantity } = req.body;

    const existingProduct = await Product.findById(productId);
    if (!existingProduct) {
      return res.status(404).json({ message: "Sản phẩm không tồn tại" });
    }

    const existingCart = await Cart.findOne({ product: productId });
    if (existingCart) {
      const updatedCart = await Cart.findOneAndUpdate(
        { product: productId },
        { $inc: { quantity } },
        { new: true }
      );
      return res.status(200).json(updatedCart);
    }

    const newCart = new Cart(req.body);
    const result = await newCart.save();
    res.status(201).json(result);
  } catch (error) {
    console.error("Error adding to cart:", error.message);
    res.status(500).json({ message: error.message });
  }
};

const removeCart = async (req, res) => {
  try {
    const { _id } = req.body;

    const productInCart = await Cart.findById(_id);
    if (!productInCart) {
      return res
        .status(404)
        .json({ message: "Sản phẩm không tồn tại trong giỏ hàng" });
    }

    if (productInCart.quantity > 1) {
      const updatedCart = await Cart.findByIdAndUpdate(
        _id,
        { $inc: { quantity: -1 } },
        { new: true }
      );
      return res.status(200).json(updatedCart);
    }

    await Cart.findByIdAndDelete(_id);
    res.status(200).json({ message: "Sản phẩm đã bị xóa khỏi giỏ hàng" });
  } catch (error) {
    console.error("Error removing from cart:", error.message);
    res.status(500).json({ message: error.message });
  }
};

const clean = async (req, res) => {
  try {
    const { _id } = req.body;

    const product = await Cart.findByIdAndDelete(_id);
    if (!product) {
      return res
        .status(404)
        .json({ message: "Sản phẩm không tồn tại trong giỏ hàng" });
    }

    res.status(200).json({ message: "Giỏ hàng đã được làm sạch thành công" });
  } catch (error) {
    console.error("Error cleaning cart:", error.message);
    res.status(500).json({ message: error.message });
  }
};

module.exports = { listCart, addCart, removeCart, clean };
