import { useState, useEffect } from "react";

export default function ChatList({ chats, onSelectChat, selectedChatId }) {
  const safeChats = chats || [];
  const [highlightedChats, setHighlightedChats] = useState([]);

  useEffect(() => {
    if (!safeChats.length) return;
    const newChats = safeChats
      .filter((c) => !highlightedChats.includes(c._id))
      .map((c) => c._id);
    if (newChats.length) {
      setHighlightedChats((prev) => [...prev, ...newChats]);
    }
  }, [safeChats]);

  const sortedChats = [...safeChats].sort((a, b) => {
    const aTime = a.messages?.[a.messages.length - 1]?.timestamp || 0;
    const bTime = b.messages?.[b.messages.length - 1]?.timestamp || 0;
    return new Date(bTime) - new Date(aTime);
  });

  return (
    <div className=" h-full overflow-y-auto bg-white">
      {sortedChats.length === 0 ? (
        <p className="p-4 text-gray-500">No chats yet</p>
      ) : (
        sortedChats.map((chat) => {
          // const lastMessage = chat.messages?.[chat.messages.length - 1]?.content || ""; // ❌ removed
          return (
            <div
              key={chat._id}
              onClick={() => {
                onSelectChat(chat._id);
                setHighlightedChats((prev) => prev.filter((id) => id !== chat._id));
              }}
              className={`flex items-center p-4 cursor-pointer border-b transition-colors ${
                selectedChatId === chat._id
                  ? "bg-blue-100"
                  : highlightedChats.includes(chat._id)
                  ? "bg-yellow-100 hover:bg-yellow-200"
                  : "hover:bg-gray-100"
              }`}
            >
              {chat.displayImage && (
                <img
                  src={chat.displayImage}
                  alt={chat.displayName}
                  className="w-10 h-10 rounded-full mr-3 object-cover"
                />
              )}
              <div className="flex flex-col">
                <span className="font-medium">{chat.displayName}</span>
                {/* Last message removed */}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
