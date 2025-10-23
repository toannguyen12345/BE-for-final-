const mongoose = require("mongoose");
const Role = require("../models/Role");

const DEFAULT_ROLES = [
  { roleName: "user", roleCode: 1 },
  { roleName: "admin", roleCode: 2 },
  { roleName: "shipper", roleCode: 3 },
];

const ensureDefaultRoles = async () => {
  try {
    await Promise.all(
      DEFAULT_ROLES.map(async ({ roleName, roleCode }) => {
        const existing = await Role.findOne({ $or: [{ roleCode }, { roleName }] });
        if (!existing) {
          await Role.create({ roleName, roleCode });
          return;
        }

        if (existing.roleCode !== roleCode || existing.roleName !== roleName) {
          existing.roleName = roleName;
          existing.roleCode = roleCode;
          await existing.save();
        }
      })
    );
  } catch (error) {
    console.error("Failed to ensure default roles:", error);
  }
};

const configDatabase = () => {
  mongoose
    .connect(process.env.MONGODB_URI || "mongodb://localhost:27017/beclone")
    .then(async () => {
      console.log("Connected!");
      await ensureDefaultRoles();
    })
    .catch((error) => {
      console.error("Database connection error:", error);
    });
};

module.exports = configDatabase;

