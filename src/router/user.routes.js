const userController = require("../controller/User.controller");
const express = require("express");
const routes = express.Router();

routes.get("/list", userController.listUsers);
routes.post("/create", userController.addUser);
routes.get("/:id", userController.getUserById);
routes.delete("/delete/:id", userController.deleteUserByID);
routes.get("/findByName/:name", userController.findUserByName);
routes.put("/updateByID/:id", userController.updateUserById);

module.exports = { routes };
