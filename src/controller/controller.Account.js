const Account = require("../models/Account");
const User = require("../models/User.model");
const role = require("../models/Role");
const jwt = require("jsonwebtoken");
const Distributor = require("../models/Distributors.model");

const SigupAccount = async (req, res) => {
  try {
    const { account, password, userName, userEmail } = req.body;
    
    const checkAccount = await Account.findOne({ account: account });
    if (checkAccount) {
      return res.status(409).json({ message: "Account already exists" });
    }

    // Tạo distributor
    const distributor = new Distributor({
      distributorName: userName,
      distributorEmail: userEmail
    });
    const distributorRecord = await distributor.save();

    // Tìm role distributor
    const findRole = await role.findOne({ roleName: "distributor" });
    if (!findRole) {
      return res.status(500).json({ message: "Distributor role not found" });
    }

    // Tạo account với role distributor
    const user = new Account({
      account,
      password,
      user: distributorRecord._id,  // Sử dụng distributor ID
      roles: [findRole._id]
    });

    if (password == null) {
      return res.status(400).send({
        message: "Password can not be empty",
      });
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
    const { account, password, userName, userEmail } = req.body;
    const userFind = await Account.findOne({ account }).populate("roles");
    const idAccount = await Account.findOne({ account });
    const result = await Account.comparePassword(password, userFind.password);
    if (!result) {
      res.status(401).send({ message: "Invalid account or password" });
      return;
    }
    const roleNames = userFind.roles.map((role) => role.roleName);
    const idUserFind = await Account.findOne({ account }).populate("user");
    const secret = process.env.SECRET_KEY;
    const setTime = { expiresIn: "1h" };
    if (!idUserFind || !idUserFind.user) {
      console.log("vo");
      const token1 = jwt.sign(
        { 
          id: userFind._id,  
          roles: roleNames 
        }, 
        secret, 
        setTime
      );
      res.status(200).send({
        message: "Login success for admin - No user info available",
        token: token1,
      });
      return;
    }

    const token = jwt.sign(
      { id: idUserFind.user._id, roles: roleNames, idAccount: idAccount._id },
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
  const tem = await Account.find();
  res.status(200).send({
    message: "Test",
    data: tem,
  });
};

module.exports = { SigupAccount, SigInAccount, Test };
