const userController = require("../controller/User.controller");
const express = require("express");
const routes = express.Router();
const upload = require("../middleware/ImageGGUpload");

routes.get("/list", userController.listUsers);
routes.post("/create", upload.single("IMG"),userController.addUser);
routes.delete("/delete/:id", userController.deleteUserByID);
routes.get("/findByName/:name", userController.findUserByName);
routes.put(
    "/updateByID/:id",
    upload.single("user-image"),
    userController.updateUserById
  );
routes.get("/findByID/:id",userController.findUserByID);
module.exports = { routes };
