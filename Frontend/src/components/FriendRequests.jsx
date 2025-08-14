// src/components/FriendRequests.jsx
import  { useEffect, useState } from "react";
import { getFriendRequests, acceptFriendRequest, rejectFriendRequest } from "../api/friendService";
import UserCard from "./UserCard";
import { toast } from "react-toastify";

export default function FriendRequests() {
  const [requests, setRequests] = useState([]);

  const load = async () => {
    try {
      const res = await getFriendRequests();
      setRequests(res.data.requests || []);
    } catch (err) {
      toast.error("Failed to load requests");
    }
  };

  useEffect(() => { load(); }, []);

  const accept = async (id) => {
    try {
      await acceptFriendRequest(id);
      toast.success("Friend added");
      load();
    } catch (err) { toast.error("Failed to accept"); }
  };

  const reject = async (id) => {
    try {
      await rejectFriendRequest(id);
      toast.info("Request rejected");
      load();
    } catch (err) { toast.error("Failed to reject"); }
  };

  return (
    <div>
      <h3 className="font-semibold mb-2">Friend Requests</h3>
      {requests.length === 0 && <div>No requests</div>}
      <div className="space-y-2">
        {requests.map(r => (
          <UserCard key={r._id} user={r} onAccept={accept} onRemove={reject} />
        ))}
      </div>
    </div>
  );
}
