

// 3rd party modules
import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import cors from "cors";
import { Server } from "socket.io";
import http from "http";


import connectDB from "./db/connect.js";

// config
dotenv.config();


// routers & utils

import  todoRoutes from "./routes/todoRoutes.js";
import  userRoutes from "./routes/userRoutes.js";
import  emailRoutes from "./routes/emailRoutes.js";
import  postRoutes from "./routes/postRoutes.js"; 
import  friendRoutes from "./routes/friendRoutes.js";
import  feedRoutes from "./routes/feedRoutes.js"; 
import  chatRoutes from "./routes/ChatRoutes.js";



 





const app = express();



//built-in middlewares
const allowedOrigin = process.env.FRONTEND_URL || "http://localhost:5173";
app.use(cors({
  origin: allowedOrigin,
  credentials: true,
}));
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true })); //ye dono lines body parser hain





// routes


app.use("/api/todos", todoRoutes);
app.use("/api/send", emailRoutes)
app.use("/api/user", postRoutes)
app.use("/api/friends", friendRoutes);
app.use("/api/page", feedRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api", userRoutes);


const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

// Chat feature
io.on("connection", (socket) => {
  console.log("⚡ New client connected:", socket.id);

  socket.on("joinRoom", (roomId) => {
    socket.join(roomId);
    console.log(`${socket.id} joined room ${roomId}`);
  });

  socket.on("sendMessage", ({ roomId, message, sender }) => {
    // Broadcast to everyone in the room except sender
    socket.to(roomId).emit("receiveMessage", { message, sender });
  });

  socket.on("disconnect", () => {
    console.log("❌ Client disconnected:", socket.id);
  });
});






//const PORT = process.env.PORT || 3007;

connectDB().then(() => {
  server.listen(process.env.PORT, () => {
    console.log(`🚀 Server running on http://localhost`);
  });
});

