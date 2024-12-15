const cartContrller = require("../controller/Cart.controller");
const express = require("express");
const routes = express.Router();

routes.get("/list/:id", cartContrller.listCart);
routes.post("/add", cartContrller.addCart);
routes.post("/remove", cartContrller.removeCart);
routes.delete("/clean", cartContrller.clean);

module.exports = { routes };
