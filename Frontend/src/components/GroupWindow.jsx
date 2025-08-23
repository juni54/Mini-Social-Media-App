// src/components/ChatWindow.jsx
import { useState, useEffect } from "react";

export default function ChatWindow({
  userId,
  selectedChatId,
  messages,
  sendMessage,
  sendGroupMessage,
}) {
  const [newMessage, setNewMessage] = useState("");

  // Auto-scroll messages to bottom
  useEffect(() => {
    const chatBox = document.getElementById("chat-box");
    if (chatBox) {
      chatBox.scrollTop = chatBox.scrollHeight;
    }
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    // Group ya Direct ke hisaab se send karo
    if (selectedChatId) {
      sendGroupMessage(newMessage);
    } else {
      // direct chat (agar receiverId dena ho to parent handle karega)
      sendMessage(newMessage);
    }

    setNewMessage("");
  };

  return (
    <div className="flex flex-col h-full w-full border rounded-lg shadow">
      {/* Messages Area */}
      <div
        id="chat-box"
        className="flex-1 p-4 overflow-y-auto bg-gray-100 rounded-t-lg"
      >
        {messages.length === 0 ? (
          <p className="text-gray-500 text-center">No messages yet...</p>
        ) : (
          messages.map((msg, index) => (
            <div
              key={index}
              className={`flex mb-2 ${
                msg.sender === userId ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`px-3 py-2 rounded-xl max-w-xs ${
                  msg.sender === userId
                    ? "bg-blue-500 text-white"
                    : "bg-gray-300 text-black"
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Input Box */}
      <form
        onSubmit={handleSend}
        className="flex items-center p-3 bg-white border-t rounded-b-lg"
      >
        <input
          type="text"
          placeholder="Type a message..."
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          className="flex-1 border rounded-lg px-3 py-2 mr-2 focus:outline-none focus:ring focus:border-blue-400"
        />
        <button
          type="submit"
          className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
        >
          Send
        </button>
      </form>
    </div>
  );
}
