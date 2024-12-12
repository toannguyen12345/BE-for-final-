"use strict";
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const salt = 10;

const accountSchema = new mongoose.Schema(
  {
    account: {
      type: String,
      required: true,
    },
    password: {
      type: String,
      required: true,
    },
    roles: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Role",
      },
    ],
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    distributor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Distributor",
    },
  },
  { versionKey: false }
);

accountSchema.pre("save", async function (next) {
  const user = this;
  if (!user.isModified("password")) {
    return next();
  }
  try {
    const hash = await bcrypt.hash(user.password, salt);
    user.password = hash;
    console.log("Hash is correct");
    next();
  } catch (err) {
    return next(err);
  }
});

accountSchema.statics.comparePassword = async function (password, hash) {
  if (!password) return false;
  try {
    const result = await bcrypt.compare(password, hash);
    return result;
  } catch (error) {
    console.error(error);
    return false;
  }
};

module.exports = mongoose.model("Account", accountSchema);
