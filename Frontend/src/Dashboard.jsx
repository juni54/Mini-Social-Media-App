import { useState } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "./hooks/useAuth";
import { logoutUser } from "./api/axiosConfig";
import Spinner from "./components/Spinner";
import api from "./api/axiosConfig"; // axios instance

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, authLoading, logout } = useAuth();

  const [loading, setLoading] = useState(false);
  const [responseMsg, setResponseMsg] = useState("");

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

  const handleAdminApiCall = async () => {
    setLoading(true);
    setResponseMsg("");
    try {
      const res = await api.get("/admin");
      setResponseMsg(res.data.message || "Success");
    } catch (error) {
      setResponseMsg(error.response?.data?.message || "Error calling /admin");
    }
    setLoading(false);
  };

  if (authLoading) return <Spinner />;

  if (!user || user.role !== "admin") {
    return <p>Access Denied</p>;
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <header className="bg-white shadow-md rounded-md p-4 mb-6 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
        <button
          onClick={handleLogout}
          className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition"
        >
          Logout
        </button>
      </header>

      <main className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-md shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Users</h2>
          <p className="text-3xl font-bold">1,024</p>
        </div>
        <div className="bg-white rounded-md shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Orders</h2>
          <p className="text-3xl font-bold">256</p>
        </div>
        <div className="bg-white rounded-md shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Revenue</h2>
          <p className="text-3xl font-bold">$12,345</p>
        </div>
      </main>

      <section className="mt-8 bg-white rounded-md shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Recent Activity</h2>
        <ul className="list-disc list-inside space-y-2 text-gray-700">
          <li>Name: {user.name}</li>
          <li>Email: {user.email}</li>
          <li>Role: {user.role}</li>
          <li>User John signed up</li>
          <li>Order #1234 placed</li>
          <li>Revenue increased by 10%</li>
          <li>User Anna updated profile</li>
          <img
            src={user.profileImage}
            alt="Profile"
            style={{
              width: "150px",
              height: "150px",
              objectFit: "cover",
              borderRadius: "50%",
              marginBottom: "1rem",
            }}
          />
        </ul>
      </section>

      {/* Admin API Call Button */}
      <section className="mt-8 bg-white rounded-md shadow p-6">
        <button
          onClick={handleAdminApiCall}
          disabled={loading}
          className={`px-4 py-2 rounded-md text-white ${
            loading
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700"
          } transition`}
        >
          {loading ? "Loading..." : "Call /admin API"}
        </button>
        {responseMsg && <p className="mt-2 text-gray-700">{responseMsg}</p>}
      </section>
    </div>
  );
}
