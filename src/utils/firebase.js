const admin = require("firebase-admin");
const serviceAccount = require("./path-to-your-service-account-file.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  storageBucket: "your-project-id.appspot.com", // Thay bằng storage bucket của bạn
});

const bucket = admin.storage().bucket();

module.exports = bucket;
