import Chat from "../models/chatSchema.js";

// 1️⃣ Create Chat
export const createChat = async (req, res) => {
  try {
    const { participants } = req.body;

    let chat = await Chat.findOne({
      participants: { $all: participants, $size: participants.length }
    });

    if (!chat) {
      chat = await Chat.create({ participants });
      console.log("New chat created:", chat);
    } else {
      console.log("Existing chat found:", chat);
    }

    // Populate participants names for frontend
    await chat.populate("participants", "name profileImage");

    res.json(chat);
  } catch (error) {
    console.error("createChat error:", error);
    res.status(500).json({ error: error.message });
  }
};

// 2️⃣ Get Chats
export const getChats = async (req, res) => {
  try {
    let chats = await Chat.find({ participants: req.user.id })
      .populate("participants", "name profileImage") // populate with correct ref
      .sort({ "messages.timestamp": -1 });

    console.log("Fetched chats:", chats);

    res.json(chats);
  } catch (error) {
    console.error("getChats error:", error);
    res.status(500).json({ error: error.message });
  }
};

// 3️⃣ Send Message
export const sendMessage = async (req, res) => {
  console.log("sendMessage payload:", req.body);
  const { chatId, content, receiverId } = req.body;

  if (!content || (!chatId && !receiverId)) {
    return res.status(400).json({ error: "Content and receiverId required" });
  }

  let chat;

  if (chatId) {
    // Existing chat
    chat = await Chat.findById(chatId);
    chat.messages.push({ sender: req.user.id, content });
    console.log("Added message to existing chat:", chatId);
  } else {
    // New chat
    chat = await Chat.create({
      participants: [req.user.id, receiverId],
      messages: [{ sender: req.user.id, content }],
    });
    console.log("Created new chat with message:", chat._id);
  }

  // Populate participants for names in response
  await chat.populate("participants", "name profileImage");

  await chat.save();
  res.json(chat);
};
