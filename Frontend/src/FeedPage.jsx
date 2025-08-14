// src/pages/FeedPage.jsx
import  { useEffect, useState } from "react";
import { getFeed } from "./api/friendService";
import { toast } from "react-toastify";

export default function FeedPage() {
  const [posts, setPosts] = useState([]);

  const load = async () => {
    try {
      const res = await getFeed();
      setPosts(res.data.posts || []);
    } catch (err) { toast.error("Failed to load feed"); }
  };

  useEffect(() => { load(); }, []);

  return (
    <div className="p-6 space-y-4">
      <h2 className="text-2xl font-bold">Your Feed</h2>
      {posts.length === 0 && <div>No posts to show</div>}
      {posts.map(p => (
        <div key={p._id} className="border p-4 rounded">
          <div className="flex items-center gap-3 mb-2">
            <img src={p.author.profileImage || "/default.png"} alt={p.author.name} style={{ width:40, height:40, borderRadius:"50%" }} />
            <div>
              <div className="font-semibold">{p.author.name}</div>
              <div className="text-xs text-gray-500">{new Date(p.createdAt).toLocaleString()}</div>
            </div>
          </div>
          <div>{p.text}</div>
          {p.image && <img src={p.image} alt="post" className="mt-2 max-w-full rounded" />}
        </div>
      ))}
    </div>
  );
}
