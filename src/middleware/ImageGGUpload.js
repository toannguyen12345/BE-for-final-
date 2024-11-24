const multer = require("multer");
const path = require("path");
const fs = require("fs");
const appRoot = require("app-root-path");

const createDirectory = (dirPath) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let uploadPath = path.join(appRoot.path, "uploads");

    if (req.originalUrl.includes("/API/Distributor")) {
      uploadPath = path.join(uploadPath, "distributors");
    } else if (req.originalUrl.includes("/user")) {
      uploadPath = path.join(uploadPath, "users");
    } else if (req.originalUrl.includes("/product")) {
      uploadPath = path.join(uploadPath, "products");
    }

    createDirectory(uploadPath);
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const identifier =
      req.body.userName ||
      req.body.productName ||
      req.body.distributorName ||
      "unknown";

    // Tạo tên file duy nhất bằng cách thêm timestamp vào tên file
    const fileName = `${identifier.replace(
      / /g,
      "_"
    )}_${Date.now()}${path.extname(file.originalname)}`;
    cb(null, fileName);
  },
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = ["image/jpeg", "image/png", "image/gif"];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Only image files are allowed"), false);
  }
};

const upload = multer({ storage, fileFilter });

module.exports = upload;
