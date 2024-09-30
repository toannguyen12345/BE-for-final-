const { default: mongoose } = require("mongoose");
const product = require("../models/Product.model");

const listProduct = async (req, res, next) => {
  try {
    const products = await product.find({});
    res.status(200).send({ products: products });
  } catch (error) {
    next(error);
  }
};

const addProduct = async (req, res, next) => {
  try {
    const newProduct = new product(req.body);
    const savedProduct = await newProduct.save();
    res.status(201).send({
      message: "Product added successfully",
      ProductModel: savedProduct,
    });
  } catch (error) {
    console.log(error);
    res.status(404).json({ message: error.message });
  }
};

const findProductByName = async (req, res, next) => {
  try {
    const name = req.params.name;
    console.log("findProductByName", name);
    const findProduct = await product.find({
      productName: new RegExp(name, "i"),
    });
    console.log("findProductByName", findProduct);
    // if (!findProduct) return res.status(404).send({ message: "Not found" });
    res.status(200).send({ findProduct });
  } catch (error) {
    next(error);
  }
};

const deleteProductById = async (req, res, next) => {
  const ID = req.params.id;
  console.log("deleteProductById", ID);
  const deleteProduct = await product.findByIdAndDelete(ID);
  if (!deleteProduct) return res.status(404).send({ message: "Not found" });
  res.status(200).send({ message: "Product deleted successfully" });
};

const updateProductById = async (req, res, next) => {
  try {
    const ID = req.params.id;
    console.log("updateProductById", ID, req.body);

    if (!mongoose.Types.ObjectId.isValid(ID)) {
      return res.status(400).json({ message: "Invalid product ID format" });
    }

    const updateProduct = await product.findByIdAndUpdate(ID, req.body, {
      new: true,
    });
    if (!updateProduct) return res.status(404).send({ message: "Not found" });
    res
      .status(200)
      .send({ message: "Product updated successfully", updateProduct });
  } catch (error) {
    console.error(error);
  }
};
module.exports = {
  listProduct,
  addProduct,
  findProductByName,
  deleteProductById,
  updateProductById,
};
