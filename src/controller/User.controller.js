const mongoose = require("mongoose");
const User = require("../models/User.model");

const addUser = async (req, res) => {
  try {
    const { userName, userBirthDay, userEmail, userAddress } = req.body;

    if (await User.findOne({ userEmail })) {
      return res.status(409).json({ message: "Email already exists" });
    }

    const newUser = new User({
      ...req.body,
      IMG: req.file ? req.file.path : null, // Get URL from Cloudinary
    });

    const savedUser = await newUser.save();
    res.status(201).json({
      message: "User added successfully",
      user: savedUser,
    });
  } catch (error) {
    console.error("Error adding user:", error);
    res.status(500).json({ message: "Internal Server Error", error: error.message });
  }
};

const listUsers = async (req, res) => {
  try {
    const users = await User.find({});
    const updatedUsers = users.map((user) => {
      const userObj = user.toObject();
      if (userObj.IMG) {
        const imagePath = resolveImagePath("users", userObj.IMG);
        userObj.IMG = fs.existsSync(imagePath) ? `/uploads/users/${userObj.IMG}` : null;
      }
      return userObj;
    });

    res.status(200).json({ users: updatedUsers });
  } catch (error) {
    console.error("Error listing users:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

const deleteUserByID = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findByIdAndDelete(id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Note: This does not delete the image from Cloudinary.
    // You might want to add that logic later.

    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    console.error("Error deleting user:", error);
    res.status(500).json({ message: "Internal Server Error", error: error.message });
  }
};

const updateUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // If a new file is uploaded, add its Cloudinary path to the updates
    if (req.file) {
      updates.IMG = req.file.path;
    }

    const updatedUser = await User.findByIdAndUpdate(id, updates, { new: true });

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      message: "User updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Error updating user:", error);
    res.status(500).json({ message: "Internal Server Error", error: error.message });
  }
};
const findUserByName = async (req, res) => {
  try {
    const name = req.params.name;
    const users = await User.find({ userName: new RegExp(name, "i") });

    res.status(200).json({ users });
  } catch (error) {
    console.error("Error finding user by name:", error);
    res.status(500).json({ message: "Internal Server Error", error: error.message });
  }
};

const findUserByID = async (req, res) => {
  try {
    const ID = req.params.id;
    const user = await User.findById(ID);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    const userObj = user.toObject();
    if (userObj.IMG) {
      const imagePath = resolveImagePath("users", userObj.IMG);
      userObj.IMG = fs.existsSync(imagePath) ? `/uploads/users/${userObj.IMG}` : null;
    }
    res.status(200).json({ user: userObj });
  } catch (error) {
    console.error("Error finding user by ID:", error);
    res.status(500).json({ message: "Internal Server Error", error: error.message });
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
  updateUserById,
  findUserByName,
  findUserByID,
};
