const mongoose = require("mongoose");
const User = require("../models/User.model");
const Account = require("../models/Account");
const path = require("path");
const fs = require("fs");

// Helper function để resolve image path
const resolveImagePath = (folder, filename) => {
  return path.join(__dirname, "../../uploads", folder, filename);
};

// Helper function để validate MongoDB ObjectId
const isValidObjectId = (id) => {
  return mongoose.Types.ObjectId.isValid(id);
};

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
    const userIds = users.map((user) => user._id);
    const accounts = await Account.find({ user: { $in: userIds } })
      .populate("roles", "roleName roleCode")
      .select("user roles");

    const accountByUser = new Map();
    accounts.forEach((account) => {
      if (account.user) {
        accountByUser.set(account.user.toString(), account);
      }
    });

    const updatedUsers = users.map((user) => {
      const userObj = user.toObject();
      // IMG từ Cloudinary là URL, trả về trực tiếp
      // Không cần kiểm tra file local vì Cloudinary đã lưu trữ

      const account = accountByUser.get(user._id.toString());
      if (account) {
        userObj.accountId = account._id;
        userObj.roles = account.roles.map((role) => ({
          roleName: role.roleName,
          roleCode: role.roleCode,
        }));
      } else {
        userObj.accountId = null;
        userObj.roles = [];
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
    const trimmedId = id.trim();

    // Validate ObjectId
    if (!isValidObjectId(trimmedId)) {
      return res.status(400).json({ message: "Invalid user ID format" });
    }

    const user = await User.findByIdAndDelete(trimmedId);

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
    const trimmedId = id.trim();

    // Validate ObjectId
    if (!isValidObjectId(trimmedId)) {
      return res.status(400).json({ message: "Invalid user ID format" });
    }

    const updates = req.body;

    // If a new file is uploaded, add its Cloudinary path to the updates
    if (req.file) {
      updates.IMG = req.file.path;
    }

    const updatedUser = await User.findByIdAndUpdate(trimmedId, updates, { new: true });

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
    const ID = req.params.id.trim();

    // Validate ObjectId
    if (!isValidObjectId(ID)) {
      return res.status(400).json({ message: "Invalid user ID format" });
    }

    const user = await User.findById(ID);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    const userObj = user.toObject();
    // IMG từ Cloudinary là URL, trả về trực tiếp
    // Không cần kiểm tra file local vì Cloudinary đã lưu trữ
    
    const account = await Account.findOne({ user: user._id })
      .populate("roles", "roleName roleCode")
      .select("user roles");

    if (account) {
      userObj.accountId = account._id;
      userObj.roles = account.roles.map((role) => ({
        roleName: role.roleName,
        roleCode: role.roleCode,
      }));
    } else {
      userObj.accountId = null;
      userObj.roles = [];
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
    const trimmedId = req.params.id.trim();

    // Validate ObjectId
    if (!isValidObjectId(trimmedId)) {
      return res.status(400).json({ message: "Invalid user ID format" });
    }

    const user = await User.findById(trimmedId);
    console.log(req.params.id);
    console.log(user);
    if (!user) {
      return res.status(404).json({ message: "User not found!!!" });
    }
    const account = await Account.findOne({ user: user._id })
      .populate("roles", "roleName roleCode")
      .select("user roles");

    const userObj = user.toObject();
    if (account) {
      userObj.accountId = account._id;
      userObj.roles = account.roles.map((role) => ({
        roleName: role.roleName,
        roleCode: role.roleCode,
      }));
    } else {
      userObj.accountId = null;
      userObj.roles = [];
    }

    res.status(200).json({ user: userObj });
  } catch (error) {
    console.log(error);
    next(error);
  }
};

/**
 * Lấy thông tin user hiện tại từ token
 * Sử dụng req.userId từ middleware Auth
 */
const getMe = async (req, res) => {
  try {
    const accountId = req.userId; // Từ middleware Verify

    if (!accountId) {
      return res.status(401).json({ message: "Unauthorized: No token provided" });
    }

    // Tìm Account để lấy user ID
    const account = await Account.findById(accountId).populate("roles", "roleName roleCode");

    if (!account || !account.user) {
      return res.status(404).json({ message: "Account or User not found" });
    }

    // Tìm User
    const user = await User.findById(account.user);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const userObj = user.toObject();
    // IMG từ Cloudinary là URL, trả về trực tiếp
    
    if (account) {
      userObj.accountId = account._id;
      userObj.roles = account.roles.map((role) => ({
        roleName: role.roleName,
        roleCode: role.roleCode,
      }));
    } else {
      userObj.accountId = null;
      userObj.roles = [];
    }

    res.status(200).json({ user: userObj });
  } catch (error) {
    console.error("Error getting current user:", error);
    res.status(500).json({ message: "Internal Server Error", error: error.message });
  }
};

module.exports = {
  addUser,
  listUsers,
  deleteUserByID,
  updateUserById,
  findUserByName,
  findUserByID,
  getMe,
};
