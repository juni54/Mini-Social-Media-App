import express from "express";
import { createChat, createGroup, getChats, getMessage, sendMessage } from "../controllers/chatController.js";
import { protect } from "../middleware/jwtMiddleware.js";



const chatRoutes = express.Router();

chatRoutes.get("/messages/:chatId", protect, getMessage);

chatRoutes.post("/send/:id", protect, sendMessage); // send message
chatRoutes.post("/send", protect, createChat);
chatRoutes.post("/create-group", protect, createGroup);
chatRoutes.get("/", protect, getChats); // get all chats for logged-in user


export default chatRoutes;