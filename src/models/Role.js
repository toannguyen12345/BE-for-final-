"use strict";
const mongoose = require("mongoose");

const roles = new mongoose.Schema(
  {
    roleName: {
      type: String,
      required: true,
    },
    roleCode: {
      type: Number,
      required: true,
      unique: true,
    },
  },
  { versionKey: false }
);

module.exports = mongoose.model("Role", roles);
