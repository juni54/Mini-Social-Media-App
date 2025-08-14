// src/pages/FriendsPage.jsx
import  { useEffect, useState } from "react";
import { getJSON } from "./api/axiosConfig";
import { sendFriendRequest } from "./api/friendService";
import FriendRequests from "./components/FriendRequests";
import FriendList from "./components/FriendList";
import UserCard from "./components/UserCard";
import { toast } from "react-toastify";

export default function FriendsPage() {
  const [users, setUsers] = useState([]);

  // load all users to show "Add" option (you can add server-side search)
  const loadUsers = async () => {
    try {
      const res = await getJSON("/users/all"); // you'll need to create a simple route that returns non-sensitive user list
      setUsers(res.data.users || []);
    } catch (err) {
      toast.error("Failed to load users");
    }
  };

  useEffect(() => { loadUsers(); }, []);

  const sendRequest = async (id) => {
    try {
      await sendFriendRequest(id);
      toast.success("Request sent");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to send request");
    }
  };

  return (
    <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="col-span-2">
        <h2 className="text-xl font-bold mb-4">Find People</h2>
        <div className="space-y-2">
          {users.map(u => (
            <UserCard key={u._id} user={u} onAdd={sendRequest}/>
          ))}
        </div>
      </div>

      <aside className="space-y-6">
        <FriendRequests />
        <FriendList />
      </aside>
    </div>
  );
}
