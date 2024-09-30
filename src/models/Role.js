"use strict";
const mongoose = require("mongoose");

const roles = new mongoose.Schema(
  {
    roleName: {
      type: String,
      required: true,
    },
  },
  { versionKey: false }
);



module.exports = mongoose.model("Role", roles);
