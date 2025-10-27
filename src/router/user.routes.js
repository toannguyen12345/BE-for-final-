const userController = require("../controller/User.controller");
const express = require("express");
const routes = express.Router();
const uploadCloud = require("../middleware/cloudinary.config");
const { Verify } = require("../middleware/Auth");

routes.get("/list", userController.listUsers);
routes.post("/create", uploadCloud.single("IMG"), userController.addUser); 
routes.delete("/delete/:id", userController.deleteUserByID);
routes.get("/findByName/:name", userController.findUserByName);
routes.put("/updateByID/:id", uploadCloud.single("IMG"), userController.updateUserById);
routes.get("/findByID/:id", userController.findUserByID);
routes.get("/me", Verify, userController.getMe);

module.exports = { routes };