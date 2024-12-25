const Account = require("../models/Account");
const User = require("../models/User.model");
const Distributor = require("../models/Distributors.model");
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
      checkRole = await role.findOne({ _id: roles });
      console.log(checkRole);
    }
    console.log(checkRole);
    if (checkRole && checkRole.roleName == "distributor") {
      console.log("Distributor");
      const distributor = new Distributor({
        distributorName: userName,
        distributorEmail: userEmail,
        distributorPhone: phone,
        distributorAddress: address,
        distributorCountry: country,
        IMG: img,
      });
      const savedUserNew = await distributor.save();
      const user = new Account({
        account,
        password,
        roles,
        distributor: savedUserNew._id,
      });
      const UserNew = await user.save();
      return res.status(200).send({ user: UserNew });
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
    if (checkRole == null) {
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
    const { account, password } = req.body;
    const userFind = await Account.findOne({ account }).populate("roles");
    console.log("â", userFind);
    console.log(account);
    console.log(password);
    const result = await Account.comparePassword(password, userFind.password);
    if (!result) {
      res.status(401).send({ message: "Invalid account or password" });
      return;
    }
    if (userFind.roles[0].roleName === "distributor") {
      const distributor = await Distributor.findById(userFind.distributor);
      if (distributor && distributor.isActive === "no") {
        return res.status(403).send({ message: "Tài khoản chưa được xác,hãy đợi xác thực" });
      }
      
      const roleNames = userFind.roles.map((role) => role.roleName);
      const idUserFind = userFind.distributor;
      const idAccount = userFind._id;
      const secret = process.env.SECRET_KEY;
      const setTime = { expiresIn: "1h" };
      if (distributor && distributor.isActive === "no") {
        return res.status(403).send({ message: "Tài khoản chưa được xác,hãy đợi xác thực" });
      }
      if (!idUserFind) {
        console.log("vo", idUserFind, idUserFind.user);
        return res.status(404).send({
          message: "Login success for admin - No user info available",
        });
      }
      const token = jwt.sign(
        { id: idUserFind, roles: roleNames, idAccount: idAccount._id },
        secret,
        setTime
      );
      return res.status(200).send({
        message: "Login success",
        token: token,
      });
    }
    const roleNames = userFind.roles.map((role) => role.roleName);
    const idUserFind = await Account.findOne({ account }).populate("roles");

    const idDistributor =
      (await Account.findOne({ account }).populate("distributor")) || "";
    const secret = process.env.SECRET_KEY;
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
  const tem = await Account.find();
  res.status(200).send({
    message: "Test",
    data: tem,
  });
};

module.exports = { SigupAccount, SigInAccount, Test };