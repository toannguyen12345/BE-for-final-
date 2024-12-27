const productController = require("../controller/Product.controller");
const express = require("express");
const routes = express.Router();
const upload = require("../middleware/ImageGGUpload");
const Middleware = require("../middleware/Auth");

routes.get(
  "/list",
  productController.listProduct
);
routes.post(
  "/create",
  upload.single("IMG"),
  // Middleware.Verify,
  // Middleware.IsDistributor,
  productController.addProduct
);
routes.get("/findByName/:name", productController.findProductByName);
routes.delete("/deleteByID/:id", productController.deleteProductById);
routes.put(
  "/updateByID/:id",
  // Middleware.Verify,
  // Middleware.IsDistributor,
  upload.single("IMG"),
  productController.updateProductById
);
routes.get("/findByID/:id", productController.findProductByID);
routes.put("/updateQuantity/:id", productController.updateProductQuantity);

module.exports = { routes };
