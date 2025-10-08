require("dotenv").config();
const Account = require("../models/Account");
const Role = require("../models/Role");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

const Verify = async (req, res, next) => {
  const authHeader = req.headers["authorization"];
  if (!authHeader) {
    return res.status(401).send({ message: "No token provided." });
  }
  const token = authHeader.split(" ")[1];
  console.log("2", token);
  jwt.verify(
    token,
    process.env.SECRET_KEY || "fallback-secret-key-123",
    (err, decoded) => {
    if (err) {
      return res.status(401).send({ message: "Unauthorized!" });
    }
    req.userId = decoded.idAccount; // Lấy ID của Account
    next();
  });
};

const IsAdmin = async (req, res, next) => {
  try {
    const temp = req.userId;
    console.log("h1", temp);
    const user = await Account.findOne({ _id: temp });
    console.log("user", user);
    if (!user) {
      return res.status(404).send({ message: "User not found." });
    }

    const role = await Role.findOne({ roleName: "admin" });

    if (!role) {
      return res.status(404).send({ message: "Admin role not found." });
    }

    if (user.roles.toString() === role._id.toString()) {
      next();
    } else {
      return res
        .status(403)
        .send({ message: "Unauthorized: Admin role required." });
    }
  } catch (err) {
    console.error("Error in IsAdmin middleware:", err);
    return res.status(500).send({ message: "Internal Server Error." });
  }
};

const IsUser = async (req, res, next) => {
  try {
    const temp = req.userId;
    const user = await Account.findOne({ _id: temp });

    if (!user) {
      return res.status(404).send({ message: "User not found." });
    }

    const role = await Role.findOne({ roleName: "user" });

    if (!role) {
      return res.status(404).send({ message: "User role not found." });
    }

    if (user.roles.toString() === role._id.toString()) {
      next();
    } else {
      return res
        .status(403)
        .send({ message: "Unauthorized: User role required." });
    }
  } catch (err) {
    console.error("Error in Isuser middleware:", err);
    return res.status(500).send({ message: "Internal Server Error." });
  }
};

const IsShipper = async (req, res, next) => {
  try {
    const temp = req.userId;
    const user = await Account.findOne({ _id: temp });

    if (!user) {
      return res.status(404).send({ message: "User not found." });
    }

    const role = await Role.findOne({ roleName: "shipper" });

    if (!role) {
      return res.status(404).send({ message: "Shipper role not found." });
    }

    if (user.roles.toString() === role._id.toString()) {
      next();
    } else {
      return res
        .status(403)
        .send({ message: "Unauthorized: Shipper role required." });
    }
  } catch (err) {
    console.error("Error in IsShipper middleware:", err);
    return res.status(500).send({ message: "Internal Server Error." });
  }
};

module.exports = { Verify, IsAdmin, IsUser, IsShipper };