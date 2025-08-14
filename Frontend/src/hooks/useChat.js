// src/hooks/useChat.jsx
import { useState, useEffect, useRef } from "react";
import io from "socket.io-client";
import { getPeopleYouMayKnow } from "../api/friendService";
import api from "../api/axiosConfig";

export default function useChat(userId) {
  const [chats, setChats] = useState([]);
  const [messages, setMessages] = useState([]);
  const [selectedChatId, setSelectedChatId] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);

  const socketRef = useRef(null);

  // Socket connect
  useEffect(() => {
    if (!userId) return;
    const socket = io("http://localhost:3007", { withCredentials: true });
    socketRef.current = socket;

    socket.on("receiveMessage", (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    return () => socket.disconnect();
  }, [userId]);

  // Fetch all users
  useEffect(() => {
    if (!userId) return;
    getPeopleYouMayKnow()
      .then((res) => {
        const data = res.data.suggestions || [];
        setAllUsers(data.filter((u) => u._id !== userId));
      })
      .finally(() => setLoadingUsers(false));
  }, [userId]);

  // Start new chat
  const startNewChat = async (otherUserId) => {
    try {
      const res = await api.post("/chat", { participants: [userId, otherUserId] });
      const chat = res.data;

      setChats((prev) =>
        prev.find((c) => c._id === chat._id) ? prev : [...prev, chat]
      );

      return chat._id;
    } catch (err) {
      console.error("Error creating chat:", err);
    }
  };

  // Send message
  const sendMessage = async (message, receiverId = null) => {
  try {
    if (!message.trim()) return;

    // Payload tayar karo
    let payload = { content: message };

    // Existing chat hai?
    if (selectedChatId) {
      payload.chatId = selectedChatId;
      // Existing chat me receiverId backend ko nahi chahiye
      const res = await api.post(`/chat/send/${selectedChatId}`, payload);

      socketRef.current.emit("sendMessage", {
        roomId: selectedChatId,
        content: message,
        sender: userId,
      });

      setMessages((prev) => [...prev, { content: message, sender: userId }]);

    } else if (receiverId) {
      // New chat ke liye receiverId zaroori hai
      payload.receiverId = receiverId;
      const res = await api.post(`/chat/send`, payload);

      socketRef.current.emit("sendMessage", {
        roomId: res.data._id, // nayi chat ka roomId
        content: message,
        sender: userId,
      });

      setMessages((prev) => [...prev, { content: message, sender: userId }]);

      // nayi chat bana, selectedChatId update karo
      setSelectedChatId(res.data._id);

      // aur state me add karo nayi chat
      setChats((prev) => [...prev, res.data]);
    } else {
      console.error("receiverId required for new chat");
    }
  } catch (err) {
    console.error("Error sending message:", err);
  }
};


  return {
    chats,
    messages,
    selectedChatId,
    setSelectedChatId,
    sendMessage,
    startNewChat,
    allUsers,
    loadingUsers,
  };
}
