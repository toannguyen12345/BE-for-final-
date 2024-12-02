const admin = require("firebase-admin");x``

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  storageBucket: "your-project-id.appspot.com",
});

const bucket = admin.storage().bucket();

module.exports = bucket;
