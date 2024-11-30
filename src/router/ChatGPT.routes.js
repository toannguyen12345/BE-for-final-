// routes/ChatGPT.routes.js
const express = require('express');
const router = express.Router();
const { chatWithGPT } = require('../controller/ChatGPT.controller');
const { Verify } = require('../middleware/Auth');

router.post('/chat', Verify, chatWithGPT);

module.exports = router;