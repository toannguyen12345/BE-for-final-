const mongoose = require("mongoose");
const Distributor = require("../models/Distributors.model");
const path = require("path");
const fs = require("fs");
const appRoot = require("app-root-path");
const Product = require("../models/Product.model");
const resolveImagePath = (folder, filename) =>
  path.join(appRoot.path, "uploads", folder, filename);

const deleteFileIfExists = (filePath) => {
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
};

const addDistributor = async (req, res) => {
  try {
    const {
      distributorName,
      distributorEmail,
      distributorPhone,
      distributorAddress,
      distributorCountry,
    } = req.body;

    if (await Distributor.findOne({ distributorEmail })) {
      return res
        .status(409)
        .json({ message: "Email đã tồn tại. Vui lòng sử dụng email khác." });
    }

    if (await Distributor.findOne({ distributorName })) {
      return res.status(422).json({
        message: "Tên nhà phân phối đã tồn tại. Vui lòng sử dụng tên khác.",
      });
    }

    const newDistributor = new Distributor({
      distributorName,
      distributorEmail,
      distributorPhone,
      distributorAddress,
      distributorCountry,
      IMG: req.file ? req.file.filename : null,
    });

    const savedDistributor = await newDistributor.save();
    res.status(201).json({
      message: "Distributor added successfully",
      distributor: savedDistributor,
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Internal Server Error", error: error.message });
  }
};

const listDistributors = async (req, res) => {
  try {
    const distributors = await Distributor.find({});
    const updatedDistributors = distributors.map((distributor) => {
      const distributorObj = distributor.toObject();
      if (distributorObj.IMG) {
        const imagePath = resolveImagePath("distributors", distributorObj.IMG);
        distributorObj.IMG = fs.existsSync(imagePath)
          ? `/uploads/distributors/${distributorObj.IMG}`
          : null;
      }
      return distributorObj;
    });

    res.status(200).json({ distributors: updatedDistributors });
  } catch (error) {
    res.status(500).json({ message: "Internal Server Error" });
  }
};

const deleteDistributorByID = async (req, res) => {
  try {
    const ID = req.params.id;

    const distributor = await Distributor.findByIdAndDelete(ID);
    if (!distributor) {
      return res.status(404).json({ message: "Distributor not found" });
    }

    if (distributor.IMG) {
      deleteFileIfExists(resolveImagePath("distributors", distributor.IMG));
    }

    res.status(200).json({ message: "Distributor deleted successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Internal Server Error", error: error.message });
  }
};

const updateDistributorByID = async (req, res) => {
  try {
    const ID = req.params.id;
    const existingDistributor = await Distributor.findById(ID);

    if (!existingDistributor) {
      return res.status(404).json({ message: "Distributor not found" });
    }

    const updates = { ...req.body };

    if (req.file) {
      if (existingDistributor.IMG) {
        deleteFileIfExists(
          resolveImagePath("distributors", existingDistributor.IMG)
        );
      }

      const fileExtension = path.extname(req.file.filename);
      let newFileName = req.file.filename;

      if (
        updates.distributorName &&
        updates.distributorName !== existingDistributor.distributorName
      ) {
        const newImageName =
          updates.distributorName.split(" ").join("_") + fileExtension;

        const oldImagePath = resolveImagePath(
          "distributors",
          req.file.filename
        );
        const newImagePath = resolveImagePath("distributors", newImageName);
        fs.renameSync(oldImagePath, newImagePath);

        newFileName = newImageName;
      }

      updates.IMG = newFileName;
    }

    const updatedDistributor = await Distributor.findByIdAndUpdate(
      ID,
      updates,
      { new: true }
    );

    res.status(200).json({
      message: "Distributor updated successfully",
      distributor: updatedDistributor,
    });
  } catch (error) {
    console.error("Error updating distributor:", error);
    res
      .status(500)
      .json({ message: "Internal Server Error", error: error.message });
  }
};

const findDistributorByName = async (req, res) => {
  try {
    const name = req.params.name;
    const distributors = await Distributor.find({
      distributorName: new RegExp(name, "i"),
    });

    res.status(200).json({ distributors });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Internal Server Error", error: error.message });
  }
};

const findDistributorByID = async (req, res) => {
  try {
    const ID = req.params.id;
    const distributor = await Distributor.findById(ID);

    if (!distributor) {
      return res.status(404).json({ message: "Distributor not found" });
    }
    const distributorObj = distributor.toObject();
    if (distributorObj.IMG) {
      const imagePath = resolveImagePath("distributors", distributorObj.IMG);
      distributorObj.IMG = fs.existsSync(imagePath)
        ? `/uploads/distributors/${distributorObj.IMG}`
        : null;
    }
    res.status(200).json({ distributor: distributorObj });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Internal Server Error", error: error.message });
  }
};

const getProductsByDistributorId = async (req, res) => {
  try {
    const distributorId = req.params.id;

    const distributor = await Distributor.findById(distributorId);
    if (!distributor) {
      return res.status(404).json({ message: "Distributor not found" });
    }

    const products = await Product.find({ distributor: distributorId });

    const updatedProducts = products.map((product) => {
      const productObj = product.toObject();
      if (productObj.IMG) {
        const imagePath = resolveImagePath("products", productObj.IMG);
        productObj.IMG = fs.existsSync(imagePath)
          ? `/uploads/products/${productObj.IMG}`
          : null;
      }
      return productObj;
    });

    res.status(200).json({
      distributor: distributor,
      products: updatedProducts,
    });
  } catch (error) {
    console.error("Error getting products by distributor:", error);
    res.status(500).json({
      message: "Internal Server Error",
      error: error.message,
    });
  }
};
const updateDistributorActiveStatus = async (req, res) => {
  try {
    const ID = req.params.id; // Lấy ID từ tham số URL
    const { isActive } = req.body; // Lấy giá trị isActive từ body

    // Kiểm tra giá trị isActive có hợp lệ không
    if (!["yes", "no"].includes(isActive)) {
      return res.status(400).json({ message: "Invalid value for isActive" });
    }

    // Cập nhật trạng thái isActive của nhà phân phối
    const updatedDistributor = await Distributor.findByIdAndUpdate(
      ID,
      { isActive: isActive },
      { new: true } // Trả về bản ghi đã cập nhật
    );

    if (!updatedDistributor) {
      return res.status(404).json({ message: "Distributor not found" });
    }

    res.status(200).json({
      message: "Distributor active status updated successfully",
      distributor: updatedDistributor,
    });
  } catch (error) {
    console.error("Error updating distributor active status:", error);
    res.status(500).json({
      message: "Internal Server Error",
      error: error.message,
    });
  }
};
const listProductDistributors = async (req, res, next) => {
  try {
    const id = req.params.id;
    const list = await Product.find({ distributor: id });
    console.log(list);
    res.status(200).json({ products: list });
  } catch (error) {
    console.error("Error finding product by ID:", error);
    res
      .status(500)
      .json({ message: "Internal Server Error", error: error.message });
  }
};

module.exports = {
  addDistributor,
  listDistributors,
  deleteDistributorByID,
  updateDistributorByID,
  findDistributorByName,
  findDistributorByID,
  getProductsByDistributorId,
  listProductDistributors,
  updateDistributorActiveStatus,
};