const categoryController = require("../controller/Category.controller");
const express = require("express");
const routes = express.Router();

routes.get("/list", categoryController.listCart);

module.exports = { routes };
