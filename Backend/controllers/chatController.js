import Chat from "../models/chatSchema.js";
import User from "../models/userSchema.js";

// Get all users
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({ _id: { $ne: req.user.id } });
    res.json({ suggestions: users });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Create Chat (one-to-one)
export const createChat = async (req, res) => {
  try {
    const { participants } = req.body;

    let chat = await Chat.findOne({
      participants: { $all: participants, $size: participants.length }
    });

    if (!chat) {
      chat = await Chat.create({ participants, messages: [] });
    }

    await chat.populate("participants", "name profileImage");

    // Emit newChat to participants
    const io = req.app.get("io");
    participants.forEach((userId) => {
      io.to(userId).emit("newChat", chat);
    });

    res.json(chat);
  } catch (error) {
    console.error("createChat error:", error);
    res.status(500).json({ error: error.message });
  }
};

// Get Chats
export const getChats = async (req, res) => {
  try {
    let chats = await Chat.find({ participants: req.user.id })
      .populate("participants", "name profileImage")
      .sort({ "messages.timestamp": -1 });

    res.json(chats);
  } catch (error) {
    console.error("getChats error:", error);
    res.status(500).json({ error: error.message });
  }
};



// Send Message
export const sendMessage = async (req, res) => {
  const { chatId, content, receiverId } = req.body;

  if (!content || (!chatId && !receiverId)) {
    return res.status(400).json({ error: "Content and receiverId required" });
  }

  const newMsg = { sender: req.user.id, content, timestamp: new Date() };
  let chat;

  if (chatId) {
    // existing chat
    chat = await Chat.findById(chatId);
    chat.messages.push(newMsg);
  } else {
    // new chat
    chat = await Chat.create({
      participants: [req.user.id, receiverId],
      messages: [newMsg],
    });
  }

  await chat.populate("participants", "name profileImage");
  await chat.save();

  const io = req.app.get("io");

  // emit message to all participants
  chat.participants.forEach((p) => {
    if (p._id.toString() !== req.user.id) {
      // 🔹 send new chat event
      io.to(p._id.toString()).emit("newChat", chat);
    }
    // 🔹 send message separately so frontend gets it in real-time
    io.to(p._id.toString()).emit("receiveMessage", {
      ...newMsg,
      roomId: chat._id,
    });
  });

  // 🔹 sender ko bhi real-time message mile
  io.to(req.user.id).emit("receiveMessage", {
    ...newMsg,
    roomId: chat._id,
  });

  res.json(chat);
};

// Create Group Chat
export const createGroup = async (req, res) => {
  const { groupName, participants } = req.body;

  if (!groupName || !participants || participants.length < 2) {
    return res.status(400).json({ message: "Invalid data" });
  }

  try {
    const groupChat = await Chat.create({
      name: groupName,
      isGroup: true,
      participants,
      messages: [],
    });

    const fullGroup = await groupChat.populate("participants", "name profileImage");

    const io = req.app.get("io");
    participants.forEach((userId) => {
      io.to(userId).emit("newChat", fullGroup);
    });

    res.json(fullGroup);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getMessage = async (req, res) => {
  try {
    const chat = await Chat.findById(req.params.chatId).populate("participants", "name profileImage");

    if (!chat) return res.status(404).json({ message: "Chat not found" });

    res.status(200).json(chat); // poora chat object including messages
  } catch (error) {
    console.error("Error fetching messages:", error);
    res.status(500).json({ message: "Internal Server Error", error: error.message });
  }
};
