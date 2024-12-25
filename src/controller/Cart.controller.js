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
    const { product, user, quantity } = req.body;
    console.log("1", product, user, quantity);
    const existingProduct = await Product.findById(product);
    console.log("2", existingProduct);
    if (!existingProduct) {
      return res.status(404).json({ message: "Sản phẩm không tồn tại" });
    }
    const existUserinCart = await Cart.findOne({
      user: user,
      product: product,
    });
    console.log("3", existUserinCart);
    if (existUserinCart === null) {
      const newCart = new Cart(req.body);
      const result = await newCart.save();
      return res.status(201).json(result);
    }
    const temp = await Cart.findByIdAndUpdate(
      { _id: existUserinCart._id },
      { $inc: { quantity } },
      { new: true }
    );
    return res.status(200).json(temp);
  } catch (error) {
    console.error("Error adding to cart:", error.message);
    res.status(500).json({ message: error.message });
  }
};

const removeCart = async (req, res) => {
  try {
    const { product, user, quantity } = req.body;
    console.log("1", req.body);
    const existingProduct = await Product.findById(product);
    console.log("2", existingProduct);
    if (!existingProduct) {
      return res.status(404).json({ message: "Sản phẩm không tồn tại" });
    }
    const existUserinCart = await Cart.findOne({
      user: user,
      product: product,
    });
    console.log("3", existUserinCart);
    if (existUserinCart === null) {
      const newCart = new Cart(req.body);
      const result = await newCart.save();
      return res.status(201).json(result);
    } else if (existUserinCart.quantity > 1) {
      const temp = await Cart.findByIdAndUpdate(
        { _id: existUserinCart._id },
        { $inc: { quantity: -1 } },
        { new: true }
      );
      return res.status(200).json(temp);
    }
    await Cart.findByIdAndDelete(existUserinCart);
    res.status(200).json({ message: "Sản phẩm đã bị xóa khỏi giỏ hàng" });
  } catch (error) {
    console.error("Error removing from cart:", error.message);
    res.status(500).json({ message: error.message });
  }
};

const clean = async (req, res) => {
  try {
    const { product, user, quantity } = req.body;
    console.log("1", req.body);
    const findProduct = await Cart.findOne({ user: user, product: product });
    console.log("2", findProduct);
    const productFind = await Cart.findByIdAndDelete({
      _id: findProduct._id,
    });
    if (!productFind) {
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

const cleanFull = async (req, res, next) => {
  try {
    const idCart = req.params.id;
    console.log("1", idCart);
    const removeItemInCart = await Cart.deleteMany({ user: idCart });
    if (!removeItemInCart) {
      return res.status(404).json({ message: "id không tồn tại" });
    }
    res.status(200).json({ message: "Thành Công" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "lỗi rồi " });
  }
};
module.exports = { listCart, addCart, removeCart, clean, cleanFull };
