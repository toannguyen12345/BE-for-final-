const cartContrller = require("../controller/Cart.controller");
const express = require("express");
const routes = express.Router();

routes.get("/list", cartContrller.listCart);
routes.post("/add", cartContrller.addCart);

module.exports = { routes };
