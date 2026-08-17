const express = require("express");
const router = express.Router();
const ChatController = require("../controller/chatController");

// Route to handle chat messages
router.post("/chatbot/message", ChatController.handleMessage);

module.exports = router;