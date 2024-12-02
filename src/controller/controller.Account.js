const Account = require("../models/Account");
const User = require("../models/User.model");
const role = require("../models/Role");
const jwt = require("jsonwebtoken");

const SigupAccount = async (req, res) => {
  try {
    const { account, password, roles, userName, userEmail } = req.body;
    console.log(req.body);
    const checkAccount = await Account.findOne({ account: account });
    if (checkAccount) {
      return res.status(409).json({ message: "Account already exists" });
    }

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
    if (!roles) {
      console.log("vo");
      const findRole = await role.findOne({ roleName: "user" });
      console.log(findRole);
      user.roles = [findRole._id];
    } else {
      console.log("not");
      const findRole = await role.findOne({ roleName: roles });
      console.log(findRole);
      user.roles = [findRole._id];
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
    const { account, password, userName, userEmail } = req.body;
    const userFind = await Account.findOne({ account }).populate("roles");
    console.log("userFind:", userFind);

    if (!userFind) {
      res.status(401).send({ message: "Invalid account or password" });
      return;
    }

    const result = await Account.comparePassword(password, userFind.password);
    if (!result) {
      res.status(401).send({ message: "Invalid account or password" });
      return;
    }

    const roleNames = userFind.roles.map((role) => role.roleName);
    const idUserFind = await Account.findOne({ account }).populate("user");
    console.log("Account with user info:", idUserFind);

    const secret = process.env.SECRET_KEY;
    const setTime = { expiresIn: "1h" };
    if (!idUserFind || !idUserFind.user) {
      console.log("vo");
      const token1 = jwt.sign({ roles: roleNames }, secret, setTime);
      res.status(200).send({
        message: "Login success for admin - No user info available",
        token: token1,
      });
      return;
    }
    if (!idUserFind || !idUserFind.user) {
      console.log("vo");
      const token1 = jwt.sign(
        {
          id: userFind._id, // Thêm ID của account
          roles: roleNames,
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

    console.log("Generated token payload:", {
      id: idUserFind.user._id,
      roles: roleNames,
    });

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
