const cart = require("../models/Cart.model");

const listCart = async (req, res, next) => {
  try {
    const cartList = await cart.find();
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
        { $inc: { quantity: 1 } },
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

module.exports = { listCart, addCart };
