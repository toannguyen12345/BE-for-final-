const { default: mongoose } = require("mongoose");
const user = require("../models/User.model");

const addUser = async (req, res, next) => {
  try {
    const newUser = new user(req.body);
    await newUser.save();
    res.status(201).json({ message: "User added successfully" });
  } catch (error) {
    next(error);
  }
};

const listUsers = async (req, res, next) => {
  try {
    const users = await user.find();
    res.status(200).send({ users: users });
  } catch (error) {
    next(error);
  }
};

const deleteUserByID = async (req, res, next) => {
  try {
    const ID = req.params.id;
    const deletedUser = await user.findByIdAndDelete(ID);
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
    const findUser = await user.find({
      userName: new RegExp(name, "i"),
    });
    console.log("find User", findUser.length);
    // if (findUser.length === 0) {
    //   return res.status(404).send({ message: "Not found" });
    // }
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

    const updateUser = await user.findByIdAndUpdate(ID, req.body, {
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

module.exports = {
  addUser,
  listUsers,
  deleteUserByID,
  findUserByName,
  updateUserById,
};
