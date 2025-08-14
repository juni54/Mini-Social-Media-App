// /components/ChatList.jsx

export default function ChatList({ chats, onSelectChat, selectedChatId, userId }) {
  const safeChats = chats || []; // undefined/null protection

  return (
    <div className="w-1/3 border-r h-full overflow-y-auto bg-white">
      {safeChats.length === 0 ? (
        <p className="p-4 text-gray-500">No chats yet</p>
      ) : (
        safeChats.map((chat) => {
          // Get the other participant
          const otherUser = chat.participants?.find((p) => p._id !== userId);

          return (
            <div
              key={chat._id}
              onClick={() => onSelectChat(chat._id)}
              className={`flex items-center p-4 cursor-pointer border-b transition-colors ${
                selectedChatId === chat._id ? "bg-blue-100" : "hover:bg-gray-100"
              }`}
            >
              {otherUser && (
                <>
                  <img
                    src={otherUser.profileImage}
                    alt={otherUser.name}
                    className="w-10 h-10 rounded-full mr-3"
                  />
                  <span className="font-medium">{otherUser.name}</span>
                </>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}
