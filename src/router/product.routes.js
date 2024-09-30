const productController = require("../controller/Product.controller");
const express = require("express");
const routes = express.Router();

routes.get("/list", productController.listProduct);
routes.post("/create", productController.addProduct);
routes.get("/findByName/:name", productController.findProductByName);
routes.delete("/deleteByID/:id", productController.deleteProductById);
routes.put("/updateByID/:id", productController.updateProductById);
module.exports = { routes };
