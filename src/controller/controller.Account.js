const Account = require("../models/Account");
const User = require("../models/User.model");
const role = require("../models/Role");
const jwt = require("jsonwebtoken");

const SigupAccount = async (req, res) => {
  try {
    const { account, password, roles, userName, userEmail } = req.body;
    console.log(req.body);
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
    console.log(req.body);


    const userFind = await Account.findOne({ account }).populate("roles");
    console.log(userFind);

    const idUserFind = await Account.findOne({ account }).populate("user");
    console.log(idUserFind);

    const result = await Account.comparePassword(password, userFind.password);
    console.log(result);
    
    if (!result) {
      res.status(401).send({ message: "Invalid account or password" });
      return;
    }
    const roleNames = userFind.roles.map((role) => role.roleName);
    const secret = process.env.SECRET_KEY;
    const setTime = { expiresIn: "1h" };
    const token = jwt.sign(
      { id: idUserFind.user._id, roles: roleNames },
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
