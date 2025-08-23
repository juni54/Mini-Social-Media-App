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

 // 🔹 Fetch messages function
const fetchMessages = async (chatId) => {
  try {
    const res = await api.get(`/chat/messages/${chatId}`);
    console.log("Fetched chat:", res.data); // debug ke liye

    const msgs = res.data.messages || [];
    setMessages(msgs);

    // 🔹 ChatList ke liye chat object ke messages bhi update karo
    setChats((prev) =>
      prev.map((c) =>
        c._id === chatId ? { ...c, messages: msgs } : c
      )
    );

  } catch (err) {
    console.error("Failed to fetch chat messages:", err);
  }
};

  // Connect socket
  useEffect(() => {
    if (!userId) return;

    const socket = io("http://localhost:3007", { withCredentials: true });
    socketRef.current = socket;

    socket.emit("register", userId);

    socket.on("receiveMessage", (msg) => {
      setChats((prev) => {
        const exists = prev.find((c) => c._id === msg.roomId);
        if (exists) {
          return prev.map((c) =>
            c._id === msg.roomId
              ? { ...c, messages: [...(c.messages || []), msg] }
              : c
          );
        } else {
          return [...prev, { _id: msg.roomId, messages: [msg] }];
        }
      });

      if (msg.roomId === selectedChatId) {
        setMessages((prev) => {
          if (prev.some((m) => m._id === msg._id && m.timestamp === msg.timestamp))
            return prev;
          return [...prev, msg];
        });
      }
    });

    socket.on("newChat", (chat) => {
      const safeChat = { ...chat, messages: chat.messages || [] };
      setChats((prev) =>
        prev.find((c) => c._id === safeChat._id) ? prev : [...prev, safeChat]
      );
    });

    return () => socket.disconnect();
  }, [userId, selectedChatId]);

  useEffect(() => {
    if (!userId || !socketRef.current) return;
    if (selectedChatId) socketRef.current.emit("joinRoom", selectedChatId);
  }, [selectedChatId, userId]);

  useEffect(() => {
    if (!userId) return;
    getPeopleYouMayKnow()
      .then((res) => {
        const data = res.data.suggestions || [];
        setAllUsers(data.filter((u) => u._id !== userId));
      })
      .finally(() => setLoadingUsers(false));
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    const fetchChats = async () => {
      try {
        const res = await api.get("/chat");
        const safeChats = res.data.map((c) => ({ ...c, messages: c.messages || [] }));
        setChats(safeChats);
      } catch (err) {
        console.error("Failed to fetch chats:", err);
      }
    };
    fetchChats();
  }, [userId]);

  // 🔹 Fetch messages jab selectedChatId change ho
  useEffect(() => {
    if (!selectedChatId) return;
    fetchMessages(selectedChatId);
  }, [selectedChatId]);

  const startNewChat = async (otherUserId) => {
    try {
      const res = await api.post("/chat/send", { participants: [userId, otherUserId] });
      const chat = { ...res.data, messages: res.data.messages || [] };

      setChats((prev) =>
        prev.find((c) => c._id === chat._id) ? prev : [...prev, chat]
      );

      socketRef.current.emit("newChat", { participants: [userId, otherUserId], chat });

      // 🔹 Immediately fetch messages for new private chat
      setSelectedChatId(chat._id);
      await fetchMessages(chat._id);

      return chat._id;
    } catch (err) {
      console.error("Error creating chat:", err);
    }
  };

  const sendMessage = async (message, receiverId = null) => {
    if (!message.trim()) return;
    try {
      let payload = { content: message };

      if (selectedChatId) {
        payload.chatId = selectedChatId;
        await api.post(`/chat/send/${selectedChatId}`, payload);

        socketRef.current.emit("sendMessage", {
          roomId: selectedChatId,
          content: message,
          sender: userId,
        });
      } else if (receiverId) {
        payload.receiverId = receiverId;
        const res = await api.post(`/chat/send`, payload);
        const newChat = { ...res.data, messages: res.data.messages || [] };

        socketRef.current.emit("sendMessage", {
          roomId: newChat._id,
          content: message,
          sender: userId,
        });

        setSelectedChatId(newChat._id);
        setChats((prev) => [...prev, newChat]);

        // 🔹 Immediately fetch messages for new private chat
        await fetchMessages(newChat._id);
      }
    } catch (err) {
      console.error("Error sending message:", err);
    }
  };

  const createGroupChat = async (groupName, participantIds) => {
    if (!groupName || participantIds.length < 1) return;
    try {
      const res = await api.post("/chat/create-group", {
        groupName,
        participants: [userId, ...participantIds],
      });

      const safeGroup = { ...res.data, messages: res.data.messages || [] };
      setChats((prev) => [...prev, safeGroup]);

      socketRef.current.emit("newChat", {
        participants: [userId, ...participantIds],
        chat: safeGroup,
      });

      // 🔹 Immediately fetch messages for new group chat
      setSelectedChatId(safeGroup._id);
      await fetchMessages(safeGroup._id);

      return safeGroup._id;
    } catch (err) {
      console.error("Error creating group chat:", err);
    }
  };

  const sendGroupMessage = async (message) => {
    if (!message.trim() || !selectedChatId) return;
    try {
      const payload = { chatId: selectedChatId, content: message };
      await api.post(`/chat/send/${selectedChatId}`, payload);

      socketRef.current.emit("sendMessage", {
        roomId: selectedChatId,
        content: message,
        sender: userId,
      });
    } catch (err) {
      console.error("Error sending group message:", err);
    }
  };

  return {
    chats,
    messages,
    selectedChatId,
    setSelectedChatId,
    sendMessage,
    startNewChat,
    createGroupChat,
    sendGroupMessage,
    allUsers,
    loadingUsers,
    socket: socketRef.current,
  };
}
