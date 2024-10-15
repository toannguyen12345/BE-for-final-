const { default: mongoose } = require("mongoose");
const User = require("../models/User.model");
const { ObjectId } = mongoose.Types;

const addUser = async (req, res, next) => {
  try {
    const newUser = new User(req.body);
    await newUser.save();
    res.status(201).json({ message: "User added successfully" });
  } catch (error) {
    next(error);
  }
};

const listUsers = async (req, res, next) => {
  try {
    console.log("Listing users");
    const users = await User.find();
    res.status(200).send({ users });
  } catch (error) {
    next(error);
  }
};

const deleteUserByID = async (req, res, next) => {
  try {
    const ID = req.params.id;
    const deletedUser = await User.findByIdAndDelete(ID);
    if (!deletedUser)
      return res.status(404).send({ message: "User not found" });
    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    next(error);
  }
};

const findUserByName = async (req, res, next) => {
  try {
    const name = req.params.name;
    console.log("find User By Name", name);
    const findUser = await User.find({
      userName: new RegExp(name, "i"),
    });
    console.log("find User", findUser.length);
    if (findUser.length === 0) {
      return res.status(404).send({ message: "Not found" });
    }
    res.status(200).send({ findUser });
  } catch (error) {
    next(error);
  }
};

const updateUserById = async (req, res, next) => {
  try {
    const ID = req.params.id;
    console.log("update", ID, req.body);

    if (!mongoose.Types.ObjectId.isValid(ID)) {
      return res.status(400).json({ message: "Invalid product ID format" });
    }

    const updateUser = await User.findByIdAndUpdate(ID, req.body, {
      new: true,
    });
    if (!updateUser) return res.status(404).send({ message: "Not found" });
    res
      .status(200)
      .send({ message: "Product updated successfully", updateUser });
  } catch (error) {
    console.error(error);
  }
};
// get id user để hiển thị userinformation
const getUserById = async (req, res, next) => {
  try {
    // const user = await User.find({ _id: req.params.id });
    // const user = await User.findOne({ _id: req.params.id });
    const user = await User.findById(req.params.id);
    console.log(req.params.id);
    console.log(user);
    if (!user) {
      return res.status(404).json({ message: "User not found!!!" });
    }
    res.status(200).json({ user });
  } catch (error) {
    console.log(error);
    next(error);
  }
};

module.exports = {
  addUser,
  listUsers,
  deleteUserByID,
  findUserByName,
  updateUserById,
  getUserById,
};
