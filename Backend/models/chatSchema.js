import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
  sender: { type: mongoose.Schema.Types.ObjectId, ref: "Mern1", required: true },
  content: { type: String,},
  timestamp: { type: Date, default: Date.now },
});

const chatSchema = new mongoose.Schema({
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: "Mern1" }], // 2 for direct chat
  messages: [messageSchema],
});

export default mongoose.model("Chat", chatSchema);