import { useState, useEffect, useRef } from "react";

export default function ChatWindow({ chat, messages, sendMessage, userId, receiverId }) {
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef(null);

  const handleSend = (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    // Decide receiverId
    const rid = receiverId || chat.participants?.find((p) => p._id !== userId)?._id;
    if (!rid) return console.error("receiverId missing!");

    sendMessage(newMessage, rid);
    setNewMessage("");
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (!chat) return <div className="flex-1 flex items-center justify-center">Select a chat</div>;

  // Find the other participant for display
  const otherUser = chat.participants?.find((p) => p._id !== userId);

  return (
    <div className="flex-1 flex flex-col h-full border-l">
      {/* Chat header with user info */}
      <div className="flex items-center p-4 border-b">
        {otherUser && (
          <>
            <img
              src={otherUser.profileImage}
              alt={otherUser.name}
              className="w-10 h-10 rounded-full mr-3"
            />
            <span className="font-bold text-lg">{otherUser.name}</span>
          </>
        )}
      </div>

      {/* Chat messages */}
      <div className="flex-1 overflow-y-auto p-4">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`mb-2 p-2 rounded max-w-xs ${
              msg.sender === userId
                ? "bg-blue-500 text-white self-end ml-auto"
                : "bg-gray-200"
            }`}
          >
            {msg.content}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input box */}
      <form onSubmit={handleSend} className="p-4 border-t flex space-x-2">
        <input
          type="text"
          className="flex-1 border rounded p-2"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type a message..."
        />
        <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">
          Send
        </button>
      </form>
    </div>
  );
}
