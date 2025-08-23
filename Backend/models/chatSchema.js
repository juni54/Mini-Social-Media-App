import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
  sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  content: { type: String },
  timestamp: { type: Date, default: Date.now },
});

const chatSchema = new mongoose.Schema({
  name: { type: String, default: "Chat" },
  isGroup: { type: Boolean, default: false },
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  messages: [messageSchema],
}, { timestamps: true });

export default mongoose.model("Chat", chatSchema);
