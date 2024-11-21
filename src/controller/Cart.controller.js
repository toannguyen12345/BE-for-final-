const cart = require("../models/Cart.model");
const product = require("../models/Product.model");
const { storage } = require("../configs/firebase");
const { ref, listAll, getDownloadURL } = require("firebase/storage");

// Lấy danh sách giỏ hàng và cập nhật ảnh từ Firebase
const listCart = async (req, res) => {
  try {
    const cartList = await cart.find().populate("product");

    // Lấy tất cả hình ảnh từ Firebase Storage
    const imagesRef = ref(storage, "files");
    const imageFilesSnapshot = await listAll(imagesRef);
    const imageMap = new Map();

    // Tạo map với tên sản phẩm và ảnh từ Firebase
    for (const imageRef of imageFilesSnapshot.items) {
      const imageName = imageRef.name;
      const productName = imageName.split("_")[0];
      const imgUrl = await getDownloadURL(imageRef);
      if (!imageMap.has(productName)) {
        imageMap.set(productName, imgUrl);
      }
    }

    // Lọc và cập nhật các sản phẩm trong giỏ hàng
    const updatedCarts = cartList
      .filter((item) => item.product) // Lọc ra các mục không có product
      .map((item) => {
        const productObj = item.product.toObject();
        if (imageMap.has(productObj.productName)) {
          productObj.IMG = imageMap.get(productObj.productName);
        }
        return {
          ...item.toObject(),
          product: productObj,
        };
      });

    res.status(200).json(updatedCarts);
  } catch (error) {
    console.error("Error listing carts:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Thêm sản phẩm vào giỏ hàng
const addCart = async (req, res) => {
  try {
    const { product: productId, quantity } = req.body;

    // Kiểm tra xem sản phẩm có tồn tại không
    const existingProduct = await product.findById(productId);
    if (!existingProduct) {
      return res.status(404).json({ message: "Sản phẩm không tồn tại" });
    }

    // Kiểm tra nếu sản phẩm đã có trong giỏ hàng
    const existingCart = await cart.findOne({ product: productId });
    if (existingCart) {
      const updatedCart = await cart.findOneAndUpdate(
        { product: productId },
        { $inc: { quantity } },
        { new: true }
      );
      return res.status(200).json(updatedCart);
    }

    // Thêm sản phẩm mới vào giỏ hàng
    const newCart = new cart(req.body);
    const result = await newCart.save();
    res.status(201).json(result);
  } catch (error) {
    console.error("Error adding to cart:", error.message);
    res.status(500).json({ message: error.message });
  }
};

// Giảm số lượng hoặc xóa sản phẩm khỏi giỏ hàng
const removeCart = async (req, res) => {
  try {
    const { _id } = req.body;

    // Tìm sản phẩm trong giỏ hàng
    const productInCart = await cart.findById(_id);
    if (!productInCart) {
      return res.status(404).json({ message: "Sản phẩm không tồn tại trong giỏ hàng" });
    }

    // Giảm số lượng nếu lớn hơn 1
    if (productInCart.quantity > 1) {
      const updatedCart = await cart.findByIdAndUpdate(
        _id,
        { $inc: { quantity: -1 } },
        { new: true }
      );
      return res.status(200).json(updatedCart);
    }

    // Xóa sản phẩm khỏi giỏ hàng nếu số lượng là 1
    await cart.findByIdAndDelete(_id);
    res.status(200).json({ message: "Sản phẩm đã bị xóa khỏi giỏ hàng" });
  } catch (error) {
    console.error("Error removing from cart:", error.message);
    res.status(500).json({ message: error.message });
  }
};

// Xóa sản phẩm khỏi giỏ hàng dựa trên ID
const clean = async (req, res) => {
  try {
    const { _id } = req.body;
    
    const product = await cart.findByIdAndDelete(_id);
    if (!product) {
      return res.status(404).json({ message: "Sản phẩm không tồn tại trong giỏ hàng" });
    }

    res.status(200).json({ message: "Giỏ hàng đã được làm sạch thành công" });
  } catch (error) {
    console.error("Error cleaning cart:", error.message);
    res.status(500).json({ message: error.message });
  }
};

module.exports = { listCart, addCart, removeCart, clean };
