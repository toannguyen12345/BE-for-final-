const mongoose = require("mongoose");
const User = require("../models/User.model");
const { storage } = require("../configs/firebase");
const {
  ref,
  uploadBytes,
  listAll,
  getDownloadURL,
  deleteObject,
} = require("firebase/storage");

const addUser = async (req, res, next) => {
  try {
    const { userName, userBirthDay, userEmail, userAddress } = req.body;

    const existingUser = await User.findOne({ userEmail });
    if (existingUser) {
      return res.status(409).json({ message: "Email already exists" });
    }

    const newUser = new User({
      userName,
      userBirthDay,
      userEmail,
      userAddress,
    });

    if (req.file) {
      const imageName = `${userName.replace(/ /g, "_")}.jpg`;
      const imgRef = ref(storage, `user/${imageName}`);
      const metadata = {
        contentType: req.file.mimetype,
      };
      await uploadBytes(imgRef, req.file.buffer, metadata);
      newUser.IMG = imageName;
    }

    const savedUser = await newUser.save();
    res.status(201).json({
      message: "User added successfully",
      user: savedUser,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(422).json({ message: "Validation error", errors });
    }

    res.status(500).json({
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

const listUsers = async (req, res, next) => {
  try {
    const users = await User.find({});
    const imagesRef = ref(storage, "user");
    const imageFilesSnapshot = await listAll(imagesRef);
    const imageMap = new Map();

    for (const imageRef of imageFilesSnapshot.items) {
      const imageName = imageRef.name;
      const userName = imageName.split("_")[0];
      const imgUrl = await getDownloadURL(imageRef);
      if (!imageMap.has(userName)) {
        imageMap.set(userName, imgUrl);
      }
    }

    const updatedUsers = users.map((us) => {
      if (imageMap.has(us.userName)) {
        return { ...us.toObject(), IMG: imageMap.get(us.userName) };
      } else {
        return us.toObject();
      }
    });

    res.status(200).send({ users: updatedUsers });
  } catch (error) {
    next(error);
  }
};

const deleteUserByID = async (req, res, next) => {
  try {
    const ID = req.params.id;
    const deleteUser = await User.findByIdAndDelete(ID);
    if (!deleteUser) return res.status(404).send({ message: "User not found" });
    if (deleteUser.IMG) {
      const imgRef = ref(storage, `user/${deleteUser.IMG}`);
      await deleteObject(imgRef);
    }
    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    next(error);
  }
};

const findUserByName = async (req, res, next) => {
  try {
    const name = req.params.name;
    const findUser = await User.find({
      userName: new RegExp(name, "i"),
    });
    res.status(200).send({ findUser });
  } catch (error) {
    next(error);
  }
};

const findUserByID = async (req, res, next) => {
  try {
    const id = req.params.id;
    if (!id) {
      return res.status(400).send({ message: "ID is required" });
    }
    const findUser = await User.findById(id);
    if (!findUser) {
      return res.status(404).send({ message: "User not found" });
    }

    const imagesRef = ref(storage, "user");
    const imageFilesSnapshot = await listAll(imagesRef);
    const imageMap = new Map();

    for (const imageRef of imageFilesSnapshot.items) {
      const imageName = imageRef.name;
      const userName = imageName.split("_")[0];
      const imgUrl = await getDownloadURL(imageRef);
      if (!imageMap.has(userName)) {
        imageMap.set(userName, imgUrl);
      }
    }
    if (imageMap.has(findUser.userName)) {
      findUser.IMG = imageMap.get(findUser.userName);
    }
    res.status(200).send({ User: findUser });
  } catch (e) {
    res.status(500).send({ message: "Internal server error" });
  }
};

const updateUserById = async (req, res) => {
  try {
    const ID = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(ID)) {
      return res.status(400).json({ message: "Invalid user ID format" });
    }

    const existingUser = await User.findById(ID);
    if (!existingUser) {
      return res.status(404).json({ message: "User not found" });
    }

    // Check for duplicate email
    if (req.body.userEmail && req.body.userEmail !== existingUser.userEmail) {
      const emailExists = await User.findOne({ userEmail: req.body.userEmail });
      if (emailExists) {
        return res.status(409).json({ message: "Email already exists" });
      }
    }

    const updates = { ...req.body };
    if (req.file) {
      const newImageName = `${req.body.userName.replace(/ /g, "_")}.jpg`;
      if (existingUser.IMG && existingUser.IMG !== newImageName) {
        const oldImgRef = ref(storage, `user/${existingUser.IMG}`);
        await deleteObject(oldImgRef);
      }
      const newImgRef = ref(storage, `user/${newImageName}`);
      const metadata = { contentType: req.file.mimetype };
      await uploadBytes(newImgRef, req.file.buffer, metadata);
      updates.IMG = newImageName;
    }
    const updatedUser = await User.findByIdAndUpdate(ID, updates, { new: true });


    if (updatedUser.IMG) {
      const imgRef = ref(storage, `user/${updatedUser.IMG}`);
      updatedUser.IMG = await getDownloadURL(imgRef);
    }

    res.status(200).send({
      message: "User updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Error updating user:", error);
    res.status(500).json({ message: "Internal Server Error", error: error.message });
  }
};

module.exports = {
  addUser,
  listUsers,
  deleteUserByID,
  findUserByName,
  updateUserById,
  findUserByID,
};
