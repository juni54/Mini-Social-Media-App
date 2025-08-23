import { useState, useEffect, useRef } from "react";

export default function ChatWindow({ chat, messages: propMessages, userId, sendMessage, sendGroupMessage }) {
  const [messages, setMessages] = useState(propMessages || []);
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef(null);

  // Sync messages with prop from useChat
  useEffect(() => {
    setMessages(propMessages || []);
  }, [propMessages]);

  // Extra sync: whenever chat changes, load its messages
  useEffect(() => {
    if (chat) {
      setMessages(chat.messages || []);
    }
  }, [chat?._id, chat?.messages]);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    if (chat?.isGroup) {
      sendGroupMessage(newMessage);
    } else {
      const receiverId = chat.participants?.find((p) => p._id !== userId)?._id;
      sendMessage(newMessage, receiverId);
    }

    setNewMessage("");
  };

  if (!chat) return <div className="flex-1 flex items-center justify-center">Select a chat</div>;

  // Header info
  let headerTitle, headerParticipants;
  if (chat.isGroup) {
    headerTitle = chat.name || "Group Chat";
    headerParticipants = chat.participants?.filter(p => p._id !== userId) || [];
  } else {
    const otherUser = chat.participants?.find((p) => p._id !== userId);
    headerTitle = otherUser?.name || "Chat";
    headerParticipants = otherUser ? [otherUser] : [];
  }

  return (
    <div className="flex-1 flex flex-col h-full border-l">
      <div className="flex items-center p-4 border-b space-x-3">
        {chat.isGroup
          ? headerParticipants.map((p) => (
              <img key={p._id} src={p.profileImage} alt={p.name} className="w-8 h-8 rounded-full" />
            ))
          : headerParticipants.map((p) => (
              <img key={p._id} src={p.profileImage} alt={p.name} className="w-10 h-10 rounded-full" />
            ))
        }
        <div className="flex flex-col">
          <span className="font-bold text-lg">{headerTitle}</span>
          {chat.isGroup && (
            <span className="text-sm text-gray-500">
              {headerParticipants.map(p => p.name).join(", ")}
            </span>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {messages.length === 0 ? (
          <p className="text-gray-500 text-center">No messages yet...</p>
        ) : (
          messages.map((msg, idx) => (
            <div
              key={idx}
              className={`mb-2 p-2 rounded max-w-xs ${
                msg.sender === userId ? "bg-blue-500 text-white self-end ml-auto" : "bg-gray-200"
              }`}
            >
              {msg.content}
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSend} className="p-4 border-t flex space-x-2">
        <input
          type="text"
          className="flex-1 border rounded p-2"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type a message..."
        />
        <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">Send</button>
      </form>
    </div>
  );
}
