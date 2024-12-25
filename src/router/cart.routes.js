const cartContrller = require("../controller/Cart.controller");
const express = require("express");
const routes = express.Router();

routes.get("/list/:id", cartContrller.listCart);
routes.post("/add", cartContrller.addCart);
routes.post("/remove", cartContrller.removeCart);
routes.post("/clean", cartContrller.clean);
routes.post("/cleanfull/:id", cartContrller.cleanFull);

module.exports = { routes };
