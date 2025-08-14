import express from "express";
import { createChat, getChats, sendMessage } from "../controllers/chatController.js";
import { protect } from "../middleware/jwtMiddleware.js";


const chatRoutes = express.Router();

chatRoutes.get("/", protect, getChats); // get all chats for logged-in user
chatRoutes.post("/send/:id", protect, sendMessage); // send message
chatRoutes.post("/", protect, createChat);


export default chatRoutes;