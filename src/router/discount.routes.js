const discountController = require("../controller/Discount.controller");
const express = require("express");
const routes = express.Router();

routes.get("/list", discountController.listDiscounts);
routes.post("/create", discountController.addDiscount);
routes.delete("/deleteByID/:id", discountController.deleteDiscountByID);
routes.get("/findByName/:name", discountController.findDiscountByName);
routes.put("/updateByID/:id", discountController.updateDiscountByID);
routes.get("/findByID/:id", discountController.findDiscountByID);

module.exports = { routes };
