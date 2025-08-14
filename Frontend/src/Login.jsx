import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { postJSON } from "./api/axiosConfig.js"; 
import Spinner from "./components/Spinner"; 

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false); // loading state
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); 
    try {
      const res = await postJSON("/login", { email, password });

      toast.success(res.data.message);

      setTimeout(() => {
        if (res.data.role === "admin") {
          navigate("/dashboard");
        } else {
          navigate("/profile");
        }
      }, 1500);
    } catch (err) {
      console.error(err);

      if (err.response?.data?.errors && Array.isArray(err.response.data.errors)) {
        err.response.data.errors.forEach((error) => {
          toast.error(error.msg);
        });
      } else {
        toast.error(err.response?.data?.message || "Login failed");
      }
    }
    setLoading(false); 
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-lg shadow-md w-full max-w-md"
      >
        <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">
          Login
        </h2>

        <label className="block mb-2 text-gray-700 font-medium" htmlFor="email">
          Email
        </label>
        <input
          id="email"
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="w-full px-4 py-2 mb-4 border border-gray-300 rounded-md"
        />

        <label
          className="block mb-2 text-gray-700 font-medium"
          htmlFor="password"
        >
          Password
        </label>
        <input
          id="password"
          type="password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="w-full px-4 py-2 mb-6 border border-gray-300 rounded-md"
        />

        <button
          type="submit"
          disabled={loading}
          className={`w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 transition-colors flex justify-center items-center ${
            loading ? "cursor-not-allowed opacity-70" : ""
          }`}
        >
          {loading ? <Spinner /> : "Login"}
        </button>
      </form>
    </div>
  );
}
