import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "./hooks/useAuth";
import useChat from "./hooks/useChat";
import { getUserFeed, createPost, logoutUser } from "./api/axiosConfig";
import {
  getFriends,
  getFriendRequests,
  sendFriendRequest,
  getPeopleYouMayKnow,
} from "./api/friendService.js";
import Spinner from "./components/Spinner";

import FriendList from "./components/FriendList";
import FriendRequests from "./components/FriendRequests";
import Notifications from "./components/Notifications"; // 🔹 Added

import {
  FaThumbsUp,
  FaCommentAlt,
  FaShare,
  FaUser,
  FaUsers,
  FaCog,
  FaComments,
  FaSignOutAlt,
  FaSearch,
  FaUsersCog,
} from "react-icons/fa";

export default function Profile() {
  const navigate = useNavigate();
  const { user, authLoading, logout } = useAuth();
  const { notifications } = useChat(user?._id);

  const [activeTab, setActiveTab] = useState("feed");
  const [posts, setPosts] = useState([]);
  const [loadingFeed, setLoadingFeed] = useState(true);
  const [newPostContent, setNewPostContent] = useState("");
  const [creatingPost, setCreatingPost] = useState(false);
  const [friends, setFriends] = useState([]);
  const [friendRequests, setFriendRequests] = useState([]);
  const [loadingFriends, setLoadingFriends] = useState(false);
  const [peopleYouMayKnow, setPeopleYouMayKnow] = useState([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [sendingRequestId, setSendingRequestId] = useState(null);
  const [sentRequests, setSentRequests] = useState({});
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredPosts, setFilteredPosts] = useState([]);
  const [filteredFriends, setFilteredFriends] = useState([]);
  const [filteredSuggestions, setFilteredSuggestions] = useState([]);

  useEffect(() => {
    if (!user) return;

    if (activeTab === "feed") {
      fetchFeed();
    } else if (activeTab === "friends") {
      fetchFriends();
      fetchFriendRequests();
      fetchPeopleYouMayKnow();
    }
  }, [user, activeTab]);

  useEffect(() => {
    filterResults();
  }, [searchQuery, posts, friends, peopleYouMayKnow]);

  // 🔹 Notifications log for frontend debugging
  // useEffect(() => {
  //   console.table("🔔 Notifications updated from Profile.jsx:", notifications);
  // }, [notifications]);

  const filterResults = () => {
    setFilteredPosts(
      posts.filter((post) =>
        post.content.toLowerCase().includes(searchQuery.toLowerCase())
      )
    );
    setFilteredFriends(
      friends.filter((friend) =>
        friend.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    );
    setFilteredSuggestions(
      peopleYouMayKnow.filter((person) =>
        person.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    );
  };

  async function fetchFeed() {
    setLoadingFeed(true);
    try {
      const res = await getUserFeed();
      setPosts(res.data.posts);
    } catch (err) {
      console.error("Failed to load feed", err);
    } finally {
      setLoadingFeed(false);
    }
  }

  async function fetchFriends() {
    setLoadingFriends(true);
    try {
      const res = await getFriends();
      setFriends(res.data.friends);
    } catch (err) {
      console.error("Failed to load friends", err);
    } finally {
      setLoadingFriends(false);
    }
  }

  async function fetchFriendRequests() {
    try {
      const res = await getFriendRequests();
      setFriendRequests(res.data.requests);
    } catch (err) {
      console.error("Failed to load friend requests", err);
    }
  }

  async function fetchPeopleYouMayKnow() {
    setLoadingSuggestions(true);
    try {
      const res = await getPeopleYouMayKnow();
      setPeopleYouMayKnow(res.data?.suggestions || []);
    } catch (err) {
      console.error("Failed to load friend suggestions", err);
    } finally {
      setLoadingSuggestions(false);
    }
  }

  const handleSendFriendRequest = async (friendId) => {
    setSendingRequestId(friendId);
    try {
      await sendFriendRequest(friendId);
      setSentRequests((prev) => ({ ...prev, [friendId]: true }));
      fetchFriendRequests();
    } catch (err) {
      console.error("Failed to send friend request", err);
    } finally {
      setSendingRequestId(null);
    }
  };

  const handleCancelFriendRequest = (friendId) => {
    setSentRequests((prev) => {
      const updated = { ...prev };
      delete updated[friendId];
      return updated;
    });
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch (error) {
      console.error("Logout API failed, clearing client state anyway");
    } finally {
      logout();
      navigate("/login");
    }
  };

  const handleLike = (postId) => console.log("Liked post:", postId);
  const handleComment = (postId) => console.log("Comment on post:", postId);
  const handleShare = (postId) => console.log("Share post:", postId);

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!newPostContent.trim()) return;

    setCreatingPost(true);
    try {
      await createPost({ content: newPostContent });
      setNewPostContent("");
      fetchFeed();
    } catch (err) {
      console.error("Failed to create post", err);
    } finally {
      setCreatingPost(false);
    }
  };

  const handleChatClick = () => {
    navigate("/chatpage");
  };

  const handleGroupChatClick = () => {
    navigate("/groupchat");
  };

  if (authLoading) return <Spinner />;
  if (!user)
    return <p className="text-center mt-8">Please login to view your profile.</p>;
  if (user.role === "admin")
    return (
      <p className="text-center mt-8">
        Access Denied. This page is only for users.
      </p>
    );

  return (
    <div className="flex min-h-screen bg-gray-100">
      <aside className="w-64 bg-white shadow-md p-6 flex flex-col space-y-4">
        <a href="/profile" className="text-2xl font-bold text-blue-600 mb-6">
          Junaid App
        </a>

        <button
          onClick={() => setActiveTab("feed")}
          className={`flex items-center space-x-2 px-4 py-2 rounded hover:bg-blue-100 ${
            activeTab === "feed" ? "bg-blue-600 text-white" : ""
          }`}
        >
          <FaUser /> <span>My Profile</span>
        </button>

        <button
          onClick={() => setActiveTab("friends")}
          className={`flex items-center space-x-2 px-4 py-2 rounded hover:bg-blue-100 ${
            activeTab === "friends" ? "bg-blue-600 text-white" : ""
          }`}
        >
          <FaUsers /> <span>Friends</span>
        </button>

        <button
          onClick={() => alert("Settings Clicked")}
          className="flex items-center space-x-2 px-4 py-2 rounded hover:bg-blue-100"
        >
          <FaCog /> <span>Setting</span>
        </button>

        <button
          onClick={handleChatClick}
          className="flex items-center space-x-2 px-4 py-2 rounded hover:bg-blue-100"
        >
          <FaComments /> <span>Chats</span>
        </button>

        <button
          onClick={handleGroupChatClick}
          className="flex items-center space-x-2 px-4 py-2 rounded hover:bg-blue-100"
        >
          <FaUsersCog /> <span>Group Chats</span>
        </button>

        <button
          onClick={handleLogout}
          className="flex items-center space-x-2 px-4 py-2 rounded hover:bg-red-100 text-red-600"
        >
          <FaSignOutAlt /> <span>Logout</span>
        </button>
      </aside>

      <main className="flex-1 p-6">
        <div className="mb-6 flex justify-between items-center">
          <div className="relative w-full max-w-lg">
            <FaSearch
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500"
              size={20}
            />
            <input
              type="text"
              className="w-full pl-10 pr-4 py-2 border rounded-md"
              placeholder="Search posts, friends, and suggestions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="ml-4 flex space-x-4 bg-white p-2 rounded shadow items-center">
            <button className="p-2 hover:bg-gray-100 rounded">
             🔔
            </button>
                      
             <Notifications notifications={notifications} />

            <button
              onClick={() => setActiveTab("friends")}
              className="p-2 hover:bg-gray-100 rounded"
            >
              <FaUsers size={20} />
            </button>
            
            <button onClick={() => alert("Settings clicked")} className="p-2 hover:bg-gray-100 rounded">
              <FaCog size={20} />
            </button>
          </div>
        </div>

        <section className="bg-white rounded-md shadow p-6 mb-6 flex items-center space-x-6">
          <img
            src={user.profileImage}
            alt="Profile"
            className="w-24 h-24 object-cover rounded-full"
          />
          <div>
            <h2 className="text-xl font-semibold mb-1">{user.name}</h2>
            <p className="text-gray-700">{user.email}</p>
            <p className="text-gray-500 text-sm">Role: {user.role}</p>
          </div>
        </section>

        {activeTab === "feed" && (
          <section>
            <form
              onSubmit={handleCreatePost}
              className="mb-6 bg-white p-4 rounded shadow"
            >
              <textarea
                className="w-full border rounded p-2 resize-none"
                rows={3}
                placeholder="What's on your mind?"
                value={newPostContent}
                onChange={(e) => setNewPostContent(e.target.value)}
                disabled={creatingPost}
              />
              <button
                type="submit"
                disabled={creatingPost || !newPostContent.trim()}
                className="mt-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition disabled:opacity-50"
              >
                {creatingPost ? "Posting..." : "Post"}
              </button>
            </form>

            {loadingFeed ? (
              <Spinner />
            ) : filteredPosts.length === 0 ? (
              <p className="text-center text-gray-600">No posts to show.</p>
            ) : (
              filteredPosts.map((post) => (
                <div
                  key={post._id}
                  className="border p-4 mb-4 rounded shadow-sm bg-white"
                >
                  <p className="text-gray-800">{post.content}</p>
                  {post.imageUrl && (
                    <img
                      src={post.imageUrl}
                      alt="Post"
                      className="mt-2 max-h-60 rounded object-cover w-full"
                    />
                  )}
                  <div className="flex space-x-6 mt-4 text-gray-600 cursor-pointer">
                    <FaThumbsUp
                      onClick={() => handleLike(post._id)}
                      className="hover:text-blue-500 text-blue-400"
                      size={20}
                      title="Like"
                    />
                    <FaCommentAlt
                      onClick={() => handleComment(post._id)}
                      className="hover:text-green-500 text-green-400"
                      size={20}
                      title="Comment"
                    />
                    <FaShare
                      onClick={() => handleShare(post._id)}
                      className="hover:text-purple-500 text-purple-400"
                      size={20}
                      title="Share"
                    />
                  </div>
                </div>
              ))
            )}
          </section>
        )}

        {activeTab === "friends" && (
          <section>
            <div className="mb-6 bg-white p-4 rounded shadow">
              <h2 className="text-lg font-semibold mb-4">Friend Requests</h2>
              {friendRequests.length === 0 ? (
                <p>No pending requests</p>
              ) : (
                <FriendRequests requests={friendRequests} />
              )}
            </div>

            <div className="mb-6 bg-white p-4 rounded shadow">
              <h2 className="text-lg font-semibold mb-4">My Friends</h2>
              {loadingFriends ? (
                <Spinner />
              ) : friends.length === 0 ? (
                <p>You have no friends yet.</p>
              ) : (
                <FriendList friends={friends} />
              )}
            </div>

            <div className="bg-white p-4 rounded shadow">
              <h2 className="text-lg font-semibold mb-4">
                People You May Know
              </h2>
              {loadingSuggestions ? (
                <Spinner />
              ) : peopleYouMayKnow.length === 0 ? (
                <p>No suggestions at the moment.</p>
              ) : (
                <ul className="space-y-4">
                  {peopleYouMayKnow.map((person) => (
                    <li
                      key={person._id}
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center space-x-3">
                        <img
                          src={person.profileImage}
                          alt={person.name}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                        <span>{person.name}</span>
                      </div>
                      <button
                        onClick={() => handleSendFriendRequest(person._id)}
                        disabled={
                          sendingRequestId === person._id ||
                          sentRequests[person._id]
                        }
                        className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600 disabled:opacity-50"
                      >
                        {sentRequests[person._id]
                          ? "Request Sent"
                          : "Add Friend"}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
