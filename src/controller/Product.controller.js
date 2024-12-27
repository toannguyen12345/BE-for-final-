const Product = require("../models/Product.model");
const path = require("path");
const fs = require("fs");
const appRoot = require("app-root-path");
const resolveImagePath = (folder, filename) =>
  path.join(appRoot.path, "uploads", folder, filename);

const deleteFileIfExists = (filePath) => {
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
};

const listProduct = async (req, res, next) => {
  try {
    const products = await Product.find({});
    const updatedProduct = products.map((product) => {
      const productObj = product.toObject();
      if (productObj.IMG) {
        const imagePath = resolveImagePath("products", productObj.IMG);
        productObj.IMG = fs.existsSync(imagePath)
          ? `/uploads/products/${productObj.IMG}`
          : null;
      }
      console.log("1", productObj.IMG);
      return productObj;
    });

    res.status(200).json({ products: updatedProduct });
  } catch (error) {
    console.error("Error listing:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};
const removeVietnameseTones = (str) => {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // Loại bỏ dấu
    .toLowerCase()
    .trim();
};
const addProduct = async (req, res, next) => {
  try {
    console.log("Request body:", req.body);
    const productNameNormalizedd = removeVietnameseTones(req.body.productName);
    const newProduct = new Product({
      productName: req.body.productName,
      productDescription: req.body.productDescription,
      ProductPrice: req.body.ProductPrice,
      ProductQuantity: req.body.ProductQuantity,
      category: req.body.category,
      IMG: req.file ? req.file.filename : null,
      distributor: req.body.userId,
      productNameNormalized: productNameNormalizedd,
    });

    const savedProduct = await newProduct.save();
    res.status(201).send({
      message: "Product added successfully",
      ProductModel: savedProduct,
    });
  } catch (error) {
    console.log("Error in addProduct:", error);
    res.status(404).json({ message: error.message });
  }
};
const normalizeStringForSearch = (str) => {
  if (typeof str !== "string") return ""; // Đảm bảo đầu vào là chuỗi
  return str
    .normalize("NFD") // Chuẩn hóa Unicode (tách ký tự đặc biệt, dấu tiếng Việt)
    .replace(/[\u0300-\u036f]/g, "") // Loại bỏ dấu
    .replace(/[^a-zA-Z0-9\s]/g, "") // Loại bỏ ký tự đặc biệt (chỉ giữ chữ, số, khoảng trắng)
    .toLowerCase() 
    .trim();  
};
const findProductByName = async (req, res, next) => {
  try {
    let name = req.params.name;

    console.log("Find product by name (raw):", name);

    if (typeof name !== "string") {
      return res.status(400).json({ message: "Search term must be a string" });
    }

    const normalizedSearchTerm = removeVietnameseTones(name);
    const products = await Product.find({
      productNameNormalized: { $regex: normalizedSearchTerm, $options: "i" },
    });

    console.log("Products found:", products);

    // Xử lý ảnh sản phẩm
    const updatedProduct = products.map((product) => {
      const productObj = product.toObject();
      if (productObj.IMG) {
        const imagePath = resolveImagePath("products", productObj.IMG);
        productObj.IMG = fs.existsSync(imagePath)
          ? `/uploads/products/${productObj.IMG}`
          : null;
      }
      return productObj;
    });

    res.status(200).json({ products: updatedProduct });
  } catch (error) {
    console.error("Error finding products by name:", error);
    res
      .status(500)
      .json({ message: "Internal Server Error", error: error.message });
  }
};

const deleteProductById = async (req, res, next) => {
  try {
    const ID = req.params.id;

    const product = await Product.findByIdAndDelete(ID);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    if (product.IMG) {
      deleteFileIfExists(resolveImagePath("products", product.IMG));
    }

    res.status(200).json({ message: "Product deleted successfully" });
  } catch (error) {
    console.error("Error deleting product:", error);
    res
      .status(500)
      .json({ message: "Internal Server Error", error: error.message });
  }
};

const updateProductById = async (req, res, next) => {
  try {
    const ID = req.params.id;
    const existingProduct = await Product.findById(ID);

    if (!existingProduct) {
      return res.status(404).json({ message: "Product not found" });
    }

    const updates = { ...req.body };

    if (req.file) {
      if (existingProduct.IMG) {
        deleteFileIfExists(resolveImagePath("products", existingProduct.IMG));
      }

      let newFileName = req.file.filename;
      if (
        updates.productName &&
        updates.productName !== existingProduct.productName
      ) {
        const newImageName =
          updates.productName.split(" ").join("_") +
          path.extname(req.file.filename);
        const oldImagePath = resolveImagePath("products", req.file.filename);
        const newImagePath = resolveImagePath("products", newImageName);
        fs.renameSync(oldImagePath, newImagePath);

        newFileName = newImageName;
      }

      updates.IMG = newFileName;
    }

    const updatedProduct = await Product.findByIdAndUpdate(ID, updates, {
      new: true,
    });
    res.status(200).json({
      message: "Product updated successfully",
      product: updatedProduct,
    });
  } catch (error) {
    console.error("Error updating product:", error);
    res
      .status(500)
      .json({ message: "Internal Server Error", error: error.message });
  }
};

const findProductByID = async (req, res) => {
  try {
    const ID = req.params.id;
    const product = await Product.findById(ID);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    const productObj = product.toObject();
    if (productObj.IMG) {
      const imagePath = resolveImagePath("products", productObj.IMG);
      productObj.IMG = fs.existsSync(imagePath)
        ? `/uploads/products/${productObj.IMG}`
        : null;
    }
    res.status(200).json({ Product: productObj });
  } catch (error) {
    console.error("Error finding product by ID:", error);
    res
      .status(500)
      .json({ message: "Internal Server Error", error: error.message });
  }
};

const updateProductQuantity = async (req, res) => {
  try {
    const { id } = req.params; // Lấy ID sản phẩm từ params
    const { quantity } = req.body; // Lấy số lượng từ body

    // Tìm sản phẩm theo ID
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    // Kiểm tra số lượng nhận vào
    if (quantity <= 0) {
      return res.status(400).json({ message: "Quantity must be greater than zero" });
    }

    // Cập nhật số lượng sản phẩm
    product.ProductQuantity -= quantity; // Trừ số lượng nhận vào số lượng hiện có
    if (product.ProductQuantity < 0) {
      return res.status(400).json({ message: "Insufficient product quantity" });
    }

    const updatedProduct = await product.save(); // Lưu thay đổi vào DB
    res.status(200).json({
      message: "Product quantity updated successfully",
      product: updatedProduct,
    });
  } catch (error) {
    console.error("Error updating product quantity:", error);
    res.status(500).json({ message: "Internal Server Error", error: error.message });
  }
};

module.exports = {
  listProduct,
  addProduct,
  findProductByName,
  deleteProductById,
  updateProductById,
  findProductByID,
  updateProductQuantity,
};