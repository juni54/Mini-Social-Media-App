import { useEffect, useState } from "react";
import ChatList from "./components/ChatList";
import ChatWindow from "./components/ChatWindow";
import useAuth from "./hooks/useAuth";
import useChat from "./hooks/useChat";
import Spinner from "./components/Spinner";
import { getPeopleYouMayKnow } from "./api/friendService";

export default function ChatPage() {
  const { user, authLoading } = useAuth();
  const {
    chats,
    messages,
    selectedChatId,
    setSelectedChatId,
    sendMessage,
    startNewChat,
  } = useChat(user?._id);

  const [allUsers, setAllUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [currentReceiverId, setCurrentReceiverId] = useState(null);

  useEffect(() => {
    if (user) {
      getPeopleYouMayKnow()
        .then((res) => {
          const data = res.data.suggestions || [];
          setAllUsers(data.filter((u) => u._id !== user._id));
          setLoadingUsers(false);
        })
        .catch(() => setLoadingUsers(false));
    }
  }, [user]);

  const handleMessageClick = async (otherUser) => {
    const chatId = await startNewChat(otherUser._id);
    setSelectedChatId(chatId);
    setCurrentReceiverId(otherUser._id);
  };

  if (authLoading) return <Spinner />;
  if (!user) return <p>Please login</p>;

  return (
    <div className="flex h-screen">
      {/* Users + Chats */}
      <div className="w-1/4 border-r border-gray-200 overflow-y-auto">
        <h2 className="p-4 font-bold border-b">All Users</h2>
        {loadingUsers ? (
          <Spinner />
        ) : (
          <ul>
            {allUsers.map((u) => (
              <li key={u._id} className="flex justify-between items-center p-3 border-b">
                <div className="flex items-center gap-2">
                  <img src={u.profileImage} alt={u.name} className="w-8 h-8 rounded-full" />
                  <span>{u.name}</span>
                </div>
                <button
                  onClick={() => handleMessageClick(u)}
                  className="bg-blue-500 text-white px-2 py-1 rounded"
                >
                  Message
                </button>
              </li>
            ))}
          </ul>
        )}

        <h2 className="p-4 font-bold border-t border-b">Your Chats</h2>
        <ChatList
          chats={chats}
          onSelectChat={setSelectedChatId}
          selectedChatId={selectedChatId}
        />
      </div>

      {/* Chat Window */}
      <div className="flex-1">
        <ChatWindow
          chat={chats.find((c) => c._id === selectedChatId)}
          messages={messages}
          sendMessage={sendMessage}
          userId={user._id}
          receiverId={currentReceiverId}
        />
      </div>
    </div>
  );
}
