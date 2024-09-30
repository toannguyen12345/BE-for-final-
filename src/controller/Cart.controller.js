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

module.exports = { listCart, addCart };
