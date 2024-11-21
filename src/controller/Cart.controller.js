const cart = require("../models/Cart.model");
const product = require("../models/Product.model");         
const { storage } = require("../configs/firebase");
const {
  ref,
  uploadBytes,
  listAll,
  getDownloadURL,
  deleteObject,
  getStorage,
} = require("firebase/storage");
const listCart = async (req, res, next) => {
  try {
    const cartList = await cart.find().populate("product");

    const imagesRef = ref(storage, "files");
    const imageFilesSnapshot = await listAll(imagesRef);
    const imageMap = new Map();

    // Tạo map tên sản phẩm và ảnh từ Firebase
    for (const imageRef of imageFilesSnapshot.items) {
      const imageName = imageRef.name;
      const productName = imageName.split("_")[0];
      const imgUrl = await getDownloadURL(imageRef);
      if (!imageMap.has(productName)) {
        imageMap.set(productName, imgUrl);
      }
    }

    // Cập nhật các sản phẩm trong giỏ hàng với ảnh từ Firebase và gán vào trường IMG của product
    const updatedProducts = cartList.map((prod) => {
      const product = prod.product.toObject(); // Lấy đối tượng product
      if (imageMap.has(product.productName)) {
        product.IMG = imageMap.get(product.productName); // Gán đường dẫn ảnh vào product
      }
      return {
        ...prod.toObject(),
        product, // Đảm bảo product chứa IMG
      };
    });

    res.status(200).send(updatedProducts);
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
