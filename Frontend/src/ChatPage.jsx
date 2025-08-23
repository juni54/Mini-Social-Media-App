import { useEffect, useState } from "react";
import ChatList from "./components/ChatList";
import ChatWindow from "./components/ChatWindow";
import useAuth from "./hooks/useAuth";
import useChat from "./hooks/useChat";
import Spinner from "./components/Spinner";

export default function ChatPage() {
  const { user, authLoading } = useAuth();
  const {
    chats,
    messages, // 🔹 Added messages from useChat
    selectedChatId,
    setSelectedChatId,
    sendMessage,
    sendGroupMessage,
    startNewChat,
    createGroupChat,
    allUsers,
    loadingUsers,
    socket,
  } = useChat(user?._id);

  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [groupName, setGroupName] = useState("");

  const handleMessageClick = async (otherUser) => {
    const chatId = await startNewChat(otherUser._id);
    setSelectedChatId(chatId);
  };

  const toggleUserSelection = (userId) => {
    setSelectedUsers((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    );
  };

  const handleCreateGroup = async () => {
    if (!groupName.trim()) return alert("Please enter a group name!");
    if (!selectedUsers.length) return alert("Select at least one user!");

    try {
      const newGroupId = await createGroupChat(groupName, selectedUsers);
      setSelectedChatId(newGroupId);
      alert("Group created successfully!");
      setIsGroupModalOpen(false);
      setSelectedUsers([]);
      setGroupName("");
    } catch (err) {
      console.error(err);
      alert("Failed to create group.");
    }
  };

  if (authLoading) return <Spinner />;
  if (!user) return <p>Please login</p>;

  return (
    <div className="flex h-screen">
      <div className="w-1/4 border-r border-gray-200 overflow-y-auto p-2">
        <div className="flex justify-between items-center mb-2">
          <h2 className="font-bold">All Users</h2>
          <button
            onClick={() => setIsGroupModalOpen(true)}
            className="bg-green-500 text-white px-2 py-1 rounded hover:bg-green-600 text-sm"
          >
            Create Group
          </button>
        </div>

        {loadingUsers ? (
          <Spinner />
        ) : (
          <ul>
            {allUsers.map((u) => (
              <li
                key={u._id}
                className="flex justify-between items-center p-2 border-b"
              >
                <div className="flex items-center gap-2">
                  <img
                    src={u.profileImage}
                    alt={u.name}
                    className="w-8 h-8 rounded-full"
                  />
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

        <h2 className="p-2 font-bold border-t border-b mt-4">Your Chats</h2>
        <ChatList
          chats={chats.map((chat) => {
            let otherUser = null;
            if (!chat.isGroup) {
              otherUser = chat.participants.find((p) => p._id !== user._id);
            }
            return {
              ...chat,
              displayName: otherUser ? otherUser.name : chat.name,
              displayImage: otherUser ? otherUser.profileImage : null,
            };
          })}
          onSelectChat={setSelectedChatId}
          selectedChatId={selectedChatId}
        />
      </div>

      <div className="flex-1 relative">
        {selectedChatId && (
          <ChatWindow
            chat={chats.find((c) => c._id === selectedChatId)}
            messages={messages} // 🔹 Pass messages from useChat
            userId={user._id}
            sendMessage={sendMessage}
            sendGroupMessage={sendGroupMessage}
          />
        )}

        {isGroupModalOpen && (
          <div className="absolute inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white p-6 rounded w-96 max-h-[80vh] overflow-y-auto">
              <h2 className="text-lg font-bold mb-4">Select Users for Group</h2>

              <div className="mb-2">
                <input
                  type="text"
                  placeholder="Enter group name"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  className="border p-1 w-full rounded"
                />
              </div>

              <ul className="max-h-64 overflow-y-auto mb-4">
                {allUsers.map((u) => (
                  <li
                    key={u._id}
                    className="flex items-center gap-2 mb-2 p-1 hover:bg-gray-100 rounded"
                  >
                    <input
                      type="checkbox"
                      checked={selectedUsers.includes(u._id)}
                      onChange={() => toggleUserSelection(u._id)}
                    />
                    <img
                      src={u.profileImage}
                      alt={u.name}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                    <span>{u.name}</span>
                  </li>
                ))}
              </ul>
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setIsGroupModalOpen(false)}
                  className="px-3 py-1 rounded border hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateGroup}
                  className="px-3 py-1 rounded bg-green-500 text-white hover:bg-green-600"
                >
                  Create
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
