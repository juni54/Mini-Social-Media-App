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
import userRoutes from "./routes/userRoutes.js";
import emailRoutes from "./routes/emailRoutes.js";
import postRoutes from "./routes/postRoutes.js"; 
import friendRoutes from "./routes/friendRoutes.js";
import feedRoutes from "./routes/feedRoutes.js"; 
import chatRoutes from "./routes/ChatRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";      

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
// Middleware to attach io to req
app.use((req, res, next) => {
  req.io = io;
  next();
});

// routes
app.use("/api/send", emailRoutes)
app.use("/api/user", postRoutes)
app.use("/api/friends", friendRoutes);
app.use("/api/page", feedRoutes); 
app.use("/api/chat", chatRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api", userRoutes);

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

// 🔹 Make io accessible in controllers
app.set("io", io);

// 🔹 Track online users
const onlineUsers = {}; // { userId: socket.id }

io.on("connection", (socket) => {
  console.log("⚡ New client connected:", socket.id);

            //User Registerrrrrrrrrrrrrrrrrrrrrrrrrrrrrr
 socket.on("register", (userId) => {
  onlineUsers[userId] = socket.id;

  socket.join(userId);

  console.log(`User ${userId} registered with socket ${socket.id}`);
});
            //User Join roommmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmm
socket.on("joinRoom", (roomId) => {
  socket.join(roomId);
  console.log(`${socket.id} joined room ${roomId}`);
});

  socket.on("sendMessage", ({ roomId, content, sender }) => {
    //handled in chatController.js
  });

  // 🔥 New event: notify specific users when a new chat/group is created
  socket.on("newChat", ({ participants, chat }) => {
    participants.forEach((userId) => {
      const receiverSocket = onlineUsers[userId];
      if (receiverSocket) {
        io.to(receiverSocket).emit("newChat", chat);
      }
    });
  });

  socket.on("disconnect", () => {
    console.log("❌ Client disconnected:", socket.id);
    // 🔹 Remove user from onlineUsers
    for (const [userId, sId] of Object.entries(onlineUsers)) {
      if (sId === socket.id) {
        delete onlineUsers[userId];
        console.log(`User ${userId} removed from online users`);
        break;
      }
    }
  });
});

//const PORT = process.env.PORT || 3007;
connectDB().then(() => {
  server.listen(process.env.PORT, () => {
    console.log(`🚀 Server running on http://localhost`);
  });
});
