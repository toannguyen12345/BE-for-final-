const Account = require("../models/Account");
const User = require("../models/User.model");
const role = require("../models/Role");
const jwt = require("jsonwebtoken");

const SigupAccount = async (req, res) => {
  try {
    const {
      account,
      password,
      roles,
      userName,
      userEmail,
      phone,
      address,
      country,
      img,
    } = req.body;
    console.log(req.body);
    const checkAccount = await Account.findOne({ account: account });
    if (checkAccount) {
      return res.status(409).json({ message: "Account already exists" });
    }
    let checkRole = null;
    if (roles) {
      console.log(roles);
      checkRole = await role.findOne({ roleName: roles });
      if (checkRole) {
        console.log("Found role:", checkRole.roleName);
      } else {
        console.log("Role not found:", roles, "- creating default user role");
        checkRole = await role.findOne({ roleName: "user" });
        if (!checkRole) {
          checkRole = await role.create({ roleName: "user" });
        }
      }
    }
    console.log(checkRole);
    const userNew = new User({
      userName,
      userEmail,
    });
    const savedUserNew = await userNew.save();
    const user = new Account({
      account,
      password,
      roles,
      user: savedUserNew._id,
    });
    if (checkRole) {
      console.log("Using role:", checkRole.roleName);
      user.roles = [checkRole._id];
    } else {
      console.log("No role specified - using default user role");
      const defaultRole = await role.findOne({ roleName: "user" });
      if (defaultRole) {
        user.roles = [defaultRole._id];
      } else {
        // Tạo role user mặc định nếu chưa có
        const newDefaultRole = await role.create({ roleName: "user" });
        user.roles = [newDefaultRole._id];
      }
    }

    if (password == null) {
      res.status(400).send({
        message: "Password can not be empty",
      });
      return;
    }
    const UserNew = await user.save();
    res.status(200).send({ user: UserNew });
  } catch (err) {
    console.log(err);
    res.status(500).send({
      message: err.message,
    });
  }
};

const SigInAccount = async (req, res) => {
  try {
    const { account, password } = req.body;
    const userFind = await Account.findOne({ account }).populate("roles");
    console.log("â", userFind);
    console.log(account);
    console.log(password);
    // Nếu không tìm thấy tài khoản
    if (!userFind) {
      return res.status(401).send({ message: "Account not found" });
    }
    const result = await Account.comparePassword(password, userFind.password);
    if (!result) {
      res.status(401).send({ message: "Invalid account or password" });
      return;
    }
    const roleNames = userFind.roles.map((role) => role.roleName);
    const idUserFind = await Account.findOne({ account }).populate("roles");

    const secret = process.env.SECRET_KEY || "fallback-secret-key-123";
    const setTime = { expiresIn: "1h" };
    if (!idUserFind || !idUserFind.user || !userFind._id) {
      console.log("idUserFind", idUserFind);
      console.log("idUserFind user", idUserFind.user);
      console.log("userFind _id ", userFind._id);
      res.status(404).send({
        message: "Login success for admin - No user info available",
      });
      return;
    }

    console.log("user123", idUserFind);
    const token = jwt.sign(
      { id: idUserFind.user._id, roles: roleNames, idAccount: userFind._id },
      secret,
      setTime
    );
    res.status(200).send({
      message: "Login success",
      token: token,
    });
  } catch (err) {
    console.log(err);
    res.status(500).send({
      message: err.message,
    });
  }
};

const Test = async (req, res) => {
  try {
    // Tìm user theo ID từ token
    const user = await Account.findById(req.userId).populate("roles");
    if (!user) {
      return res.status(404).send({ message: "User not found" });
    }
    res.status(200).send({ user });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

module.exports = { SigupAccount, SigInAccount, Test };