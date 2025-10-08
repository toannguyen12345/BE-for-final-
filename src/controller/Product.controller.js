const Product = require("../models/Product.model");

// Helper function to normalize strings for searching
const removeVietnameseTones = (str) => {
  if (!str) return "";
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
};

const listProduct = async (req, res) => {
  try {
    const products = await Product.find({});
    res.status(200).json({ products });
  } catch (error) {
    console.error("Error listing products:", error);
    res.status(500).json({ message: "Internal Server Error", error: error.message });
  }
};

const addProduct = async (req, res) => {
  try {
    // Log để debug
    console.log("Request body:", req.body);
    console.log("Request file:", req.file);

    // Clean up keys (remove whitespace/tabs)
    const cleanBody = {};
    for (const key in req.body) {
      cleanBody[key.trim()] = req.body[key];
    }
    req.body = cleanBody;

    const productNameNormalized = removeVietnameseTones(req.body.productName || "");

    // Validate required fields
    if (!req.body.productName || !req.body.productDescription || !req.body.ProductPrice || !req.body.ProductQuantity || !req.body.category) {
      console.log("Missing fields check:", {
        productName: !!req.body.productName,
        productDescription: !!req.body.productDescription,
        ProductPrice: !!req.body.ProductPrice,
        ProductQuantity: !!req.body.ProductQuantity,
        category: !!req.body.category
      });
      return res.status(400).json({
        message: "Missing required fields: productName, productDescription, ProductPrice, ProductQuantity, category",
        received: Object.keys(req.body)
      });
    }

    // Validate numeric fields
    const price = Number(req.body.ProductPrice);
    const quantity = Number(req.body.ProductQuantity);

    if (isNaN(price) || price <= 0) {
      return res.status(400).json({
        message: "ProductPrice must be a valid number greater than 0"
      });
    }

    if (isNaN(quantity) || quantity < 0) {
      return res.status(400).json({
        message: "ProductQuantity must be a valid number greater than or equal to 0"
      });
    }

    const newProduct = new Product({
      productName: req.body.productName,
      productDescription: req.body.productDescription,
      ProductPrice: price,
      ProductQuantity: quantity,
      category: req.body.category,
      productNameNormalized,
      IMG: req.file ? req.file.path : null, // Get URL from Cloudinary
    });

    const savedProduct = await newProduct.save();
    res.status(201).json({
      message: "Product added successfully",
      product: savedProduct,
    });
  } catch (error) {
    console.error("Error adding product:", error);
    res.status(500).json({ message: "Internal Server Error", error: error.message });
  }
};

const updateProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    if (req.file) {
      updates.IMG = req.file.path; // Update with new Cloudinary URL
    }

    const updatedProduct = await Product.findByIdAndUpdate(id, updates, { new: true });

    if (!updatedProduct) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.status(200).json({
      message: "Product updated successfully",
      product: updatedProduct,
    });
  } catch (error) {
    console.error("Error updating product:", error);
    res.status(500).json({ message: "Internal Server Error", error: error.message });
  }
};

const findProductByName = async (req, res) => {
  try {
    const { name } = req.params;
    const products = await Product.find({ productName: new RegExp(name, "i") });
    res.status(200).json({ products });
  } catch (error) {
    console.error("Error finding product by name:", error);
    res.status(500).json({ message: "Internal Server Error", error: error.message });
  }
};

const deleteProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findByIdAndDelete(id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.status(200).json({ message: "Product deleted successfully" });
  } catch (error) {
    console.error("Error deleting product:", error);
    res.status(500).json({ message: "Internal Server Error", error: error.message });
  }
};

const findProductByID = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.status(200).json({ product });
  } catch (error) {
    console.error("Error finding product by ID:", error);
    res.status(500).json({ message: "Internal Server Error", error: error.message });
  }
};

const updateProductQuantity = async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity } = req.body;

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    product.ProductQuantity = quantity;
    await product.save();

    res.status(200).json({ message: "Quantity updated", product });
  } catch (error) {
    console.error("Error updating quantity:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

module.exports = {
  listProduct,
  addProduct,
  updateProductById,
  findProductByID,
  findProductByName,
  deleteProductById,
  updateProductQuantity,
};