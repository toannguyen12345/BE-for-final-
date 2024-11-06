const { initializeApp } = require("firebase/app");
const { getStorage } = require("firebase/storage");

const firebaseConfig = {
  apiKey: "AIzaSyDQGjAIVQWbm0YHCIfMtzTzLZnXs23rCdU",
  authDomain: "capstonee1.firebaseapp.com",
  projectId: "capstonee1",
  storageBucket: "capstonee1.appspot.com",
  messagingSenderId: "504201945920",
  appId: "1:504201945920:web:8e045567c1614a1822d0a5",
};

// Initialize Firebase
const firebaseApp = initializeApp(firebaseConfig);
const storage = getStorage(firebaseApp);

// Export using module.exports
module.exports = { storage };

// Import the functions you need from the SDKs you need
// import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// const firebaseConfig = {
//   apiKey: "AIzaSyDQGjAIVQWbm0YHCIfMtzTzLZnXs23rCdU",
//   authDomain: "capstonee1.firebaseapp.com",
//   projectId: "capstonee1",
//   storageBucket: "capstonee1.appspot.com",
//   messagingSenderId: "504201945920",
//   appId: "1:504201945920:web:8e045567c1614a1822d0a5"
// };

// Initialize Firebase
// const app = initializeApp(firebaseConfig);
