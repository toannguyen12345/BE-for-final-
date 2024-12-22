const distributorController = require("../controller/Distributors.controller");
const express = require("express");
const routes = express.Router();
const upload = require("../middleware/ImageGGUpload");

routes.get("/list", distributorController.listDistributors);
routes.post(
  "/create",
  upload.single("IMG"),
  distributorController.addDistributor
);
routes.delete("/delete/:id", distributorController.deleteDistributorByID);
routes.get("/findByName/:name", distributorController.findDistributorByName);
routes.put(
  "/updateByID/:id",
  upload.single("IMG"),
  distributorController.updateDistributorByID
);
routes.get("/findByDis/:id", distributorController.findDistributorByID);
routes.get(
  "/getProductsByDistributorId/:id",
  distributorController.getProductsByDistributorId
);
routes.get("/listProduct/:id", distributorController.listProductDistributors);
routes.put("/updateActive/:id", distributorController.updateDistributorActiveStatus);
module.exports = { routes };
