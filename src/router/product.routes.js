const productController = require("../controller/Product.controller");
const express = require("express");
const routes = express.Router();
const uploadCloud = require("../middleware/cloudinary.config");
const Middleware = require("../middleware/Auth");

routes.get(
  "/list",
  productController.listProduct
);
routes.post("/create", uploadCloud.single('IMG'), productController.addProduct);
routes.get("/findByName/:name", productController.findProductByName);
routes.delete("/deleteByID/:id", productController.deleteProductById);
routes.put("/updateByID/:id", uploadCloud.single('IMG'), productController.updateProductById);
routes.get("/findByID/:id", productController.findProductByID);
routes.put("/updateQuantity/:id", productController.updateProductQuantity);

module.exports = { routes };
