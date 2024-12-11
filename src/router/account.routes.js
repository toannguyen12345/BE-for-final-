const Account = require("../controller/controller.Account");
const Middleware = require("../middleware/Auth");
const express = require("express");
const routes = express.Router();

routes.use((req, res, next) => {
  res.header(
    "Access-Control-Allow-Headers",
    "x-access-token, Origin, Content-Type, Accept"
  );
  next();
});

routes.post("/register", Account.SigupAccount);
routes.post("/sigin", Account.SigInAccount);
routes.get("/test", Middleware.Verify, Account.Test);
routes.get("/user", Middleware.Verify, Middleware.IsUser, Account.Test);
routes.get("/admin", Middleware.Verify, Middleware.IsAdmin, Account.Test);
routes.get("/shipper", Middleware.Verify, Middleware.IsShipper, Account.Test);
routes.get("/distributor", Middleware.Verify, Middleware.IsDistributor, Account.Test);
module.exports = { routes };