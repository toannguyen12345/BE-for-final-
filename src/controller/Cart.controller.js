const cart = require("../models/Cart.model");
const product = require("../models/Product.model");

const listCart = async (req, res, next) => {
  try {
    const cartList = await cart.find().populate("product");
    res.status(200).json(cartList);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

const addCart = async (req, res) => {
  try {
    const newCart = new cart(req.body);
    const listCart = await cart.find();
    const checkProduct = listCart.some((item) =>
      item.product.equals(newCart.product)
    );
    if (checkProduct) {
      const updatedCart = await cart.findOneAndUpdate(
        { product: newCart.product },
        { $inc: { quantity: newCart.quantity } },
        { new: true }
      );
      return res.status(200).json(updatedCart);
    }
    const result = await newCart.save();
    res.status(201).json(result);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: error });
  }
};

const removeCart = async (req, res) => {
  try {
    const { _id } = req.body;
    console.log("toi", _id);
    const product = await cart.findOne({ _id: _id });
    console.log(product);
    console.log(product.quantity);
    if (product.quantity > 1) {
      console.log("hahaha");
      const update = await cart.findByIdAndUpdate(
        _id,
        {
          $inc: { quantity: -1 },
        },
        { new: true }
      );
      return res.status(200).json(update);
    }
    await cart.findByIdAndDelete(_id);
    res.status(200).json({ message: "remove" });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: error });
  }
};

const clean = async (req, res) => {
  try {
    const { _id } = req.body;
    const product = await cart.findByIdAndDelete({ _id: _id });
    res.status(200).json({ message: "clean success" });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: error });
  }
};

module.exports = { listCart, addCart, removeCart, clean };
