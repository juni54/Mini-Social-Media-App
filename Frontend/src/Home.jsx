import React from "react";
import { useNavigate } from "react-router-dom";

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 p-6">
      <h1 className="text-4xl font-bold text-gray-800 mb-4">
        Welcome to 1st MERN App
      </h1>
      <p className="text-gray-600 mb-8 text-center max-w-md">
        This is a simple MERN stack project to demonstrate signup, login, and dashboard functionality with <span className="font-semibold">ExpressJS</span>, <span className="font-semibold">MongoDB Atlas</span>, and <span className="font-semibold">Mongoose</span>.
      </p>

      <div className="space-x-4">
        <button
          onClick={() => navigate("/signup")}
          className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 transition"
        >
          Sign Up
        </button>
        <button
          onClick={() => navigate("/login")}
          className="bg-green-600 text-white px-6 py-3 rounded-md hover:bg-green-700 transition"
        >
          Login
        </button>
      </div>
    </div>
  );
}
