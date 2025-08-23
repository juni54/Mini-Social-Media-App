// src/pages/GroupChat.jsx
import { useState, useEffect } from "react";
import useChat from "./hooks/useChat";
import useAuth  from "./hooks/useAuth"; // assuming you have auth context

export default function GroupChat() {
  const { user } = useAuth(); // ✅ logged-in user
  const {
    messages,
    sendMessage,
    selectedChatId,
    setSelectedChatId,
    allUsers,
    loadingUsers,
  } = useChat(user?._id);

  const [newMessage, setNewMessage] = useState("");

  // Select a group chat room manually (for now demo)
  useEffect(() => {
    // Agar already koi group chat select nahi h, default ek room set kar do
    if (!selectedChatId) {
      setSelectedChatId("global-group-room"); // 👈 ek common group id
    }
  }, [selectedChatId, setSelectedChatId]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    sendMessage(newMessage); // ✅ selectedChatId hook se auto jayega
    setNewMessage("");
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-blue-600 text-white p-4 font-bold">
        Group Chat Room
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {messages.length > 0 ? (
          messages.map((msg, i) => (
            <div
              key={i}
              className={`p-2 rounded-lg max-w-xs ${
                msg.sender === user._id
                  ? "bg-blue-500 text-white self-end ml-auto"
                  : "bg-gray-300 text-black"
              }`}
            >
              <span className="block text-xs text-gray-700">
                {msg.sender === user._id ? "You" : msg.sender}
              </span>
              <span>{msg.content}</span>
            </div>
          ))
        ) : (
          <p className="text-gray-500">No messages yet...</p>
        )}
      </div>

      {/* Input */}
      <form
        onSubmit={handleSendMessage}
        className="p-4 flex border-t bg-white"
      >
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          className="flex-1 border rounded-lg px-4 py-2 focus:outline-none"
          placeholder="Type a message..."
        />
        <button
          type="submit"
          className="ml-2 bg-blue-600 text-white px-4 py-2 rounded-lg"
        >
          Send
        </button>
      </form>
    </div>
  );
}
