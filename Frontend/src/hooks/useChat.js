import { useState, useEffect, useRef } from "react";
import io from "socket.io-client";
import { getPeopleYouMayKnow } from "../api/friendService";
import api from "../api/axiosConfig";

export default function useChat(userId) {
  const [chats, setChats] = useState([]);
  const [messages, setMessages] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [selectedChatId, setSelectedChatId] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);

  const socketRef = useRef(null);

  const fetchMessages = async () => {
    try {
      const res = await api.get(`/chat/messages/${chatId}`);
      const msgs = res.data.messages || [];
      setMessages(msgs);

      setChats((prev) =>
        prev.map((c) => (c._id === chatId ? { ...c, messages: msgs } : c))
      );
    } catch (err) {
      console.error("Failed to fetch chat messages:", err);
    }
  };  




          //Main Use Effecttttttttttttttttttttttttttttttttt

          
   useEffect(() => {
    if (!userId) return;

    // 1️⃣ Socket connection setup
    const socket = io("http://localhost:3007", { withCredentials: true });
    socketRef.current = socket;

    // 2️⃣ Notify backend about current user
    socket.emit("register", userId);

    // 3️⃣ Incoming message listener
    socket.on("receiveMessage", (msg) => {
      // Update chats array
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

      // Update selected chat messages
      if (msg.roomId === selectedChatId) {
        setMessages((prev) => {
          if (prev.some((m) => m._id === msg._id && m.timestamp === msg.timestamp))
            return prev;
          return [...prev, msg];
        });
      }
    });

    // 4️⃣ Incoming notification listener
    socket.on("newNotification", (notif) => {
      console.table(notif);
//       const frontendNotif = {
//   _id: notif._id || Date.now(),
//   type: notif.type,
//   message: notif.message || "",               // ⚠️ yahan 'message' use karo, 'content' nahi
//   sender: notif.sender?.name || "Unknown",
//   senderId: notif.sender?._id || null,
//   senderProfile: notif.sender?.profileImage || "",
//   user: notif.user || "Juni",
//   timestamp: notif.createdAt || new Date().toISOString(),
//   read: false,
  
// };
 
      setNotifications((prev) => [notif, ...prev]);
    });

    // 5️⃣ New chat listener
    socket.on("newChat", (chat) => {
      const safeChat = { ...chat, messages: chat.messages || [] };
      setChats((prev) =>
        prev.find((c) => c._id === safeChat._id) ? prev : [...prev, safeChat]
      );
    });

    // 6️⃣ Cleanup on unmount
    return () => {
      socket.disconnect();
    };
  }, [userId, selectedChatId]);



/////////////////////////////////////////////////////////////////////





   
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

  useEffect(() => {
    if (!selectedChatId) return;
    fetchMessages(selectedChatId);
  }, [selectedChatId]);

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
       

        const notifRes = await api.post("/notifications", {
          type: "message",
          sender: userId,
          user: receiverId,
          message: message,
        });
        console.table(notifRes.data);
         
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

        await fetchMessages(newChat._id);
}
    } catch (err) {
      console.error("Error sending message:", err);
    }
  };

  const startNewChat = async (otherUserId) => {
    try {
      const res = await api.post("/chat/send", { participants: [userId, otherUserId] });
      const chat = { ...res.data, messages: res.data.messages || [] };

      setChats((prev) =>
        prev.find((c) => c._id === chat._id) ? prev : [...prev, chat]
      );

      socketRef.current.emit("newChat", { participants: [userId, otherUserId], chat });

      setSelectedChatId(chat._id);
      await fetchMessages(chat._id);

      return chat._id;
    } catch (err) {
      console.error("Error creating chat:", err);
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
    notifications,
    socket: socketRef.current,
  };
}
