// src/components/FriendList.jsx
import React, { useEffect, useState } from "react";
import { getFriends, removeFriend } from "../api/friendService";
import UserCard from "./UserCard";
import { toast } from "react-toastify";

export default function FriendList() {
  const [friends, setFriends] = useState([]);

  const load = async () => {
    try {
      const res = await getFriends();
      setFriends(res.data.friends || []);
    } catch (err) {
      toast.error("Failed to load friends");
    }
  };

  useEffect(() => { load(); }, []);

  const remove = async (id) => {
    try {
      await removeFriend(id);
      toast.success("Friend removed");
      load();
    } catch (err) {
      toast.error("Failed to remove friend");
    }
  };

  return (
    <div>
      <h3 className="font-semibold mb-2">Friends</h3>
      {friends.length === 0 && <div>No friends yet</div>}
      <div className="space-y-2">
        {friends.map(f => (
          <UserCard key={f._id} user={f} onRemove={remove} />
        ))}
      </div>
    </div>
  );
}
