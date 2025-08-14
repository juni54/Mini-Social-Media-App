import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { postFormData } from "./api/axiosConfig.js";
import { toast } from "react-toastify";
import Spinner from "./components/Spinner"; // 👈 spinner import

export default function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [profileImage, setProfileImage] = useState(null);
  const [loading, setLoading] = useState(false); // 👈 loading state
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); // 👈 spinner start
    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("email", email);
      formData.append("password", password);
      if (profileImage) {
        formData.append("profileImage", profileImage);
      }

      const res = await postFormData("/signup", formData);

      toast.success(res.data.message);
      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (err) {
      console.error(err);
      if (err.response?.data?.errors && Array.isArray(err.response.data.errors)) {
        err.response.data.errors.forEach((error) => {
          toast.error(error.msg);
        });
      } else {
        toast.error(err.response?.data?.message || "Signup failed");
      }
    } finally {
      setLoading(false); // 👈 spinner stop
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-lg shadow-md w-full max-w-md"
      >
        <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">
          Sign Up
        </h2>

        <label className="block mb-2 text-gray-700 font-medium" htmlFor="name">
          Name
        </label>
        <input
          id="name"
          type="text"
          placeholder="Enter your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="w-full px-4 py-2 mb-4 border border-gray-300 rounded-md"
        />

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
          className="w-full px-4 py-2 mb-4 border border-gray-300 rounded-md"
        />

        <label
          className="block mb-2 text-gray-700 font-medium"
          htmlFor="profileImage"
        >
          Profile Image
        </label>
        <input
          id="profileImage"
          type="file"
          accept="*/*"
          onChange={(e) => setProfileImage(e.target.files[0])}
          className="hidden"
        />
        <label
          htmlFor="profileImage"
          className="flex items-center justify-center w-full px-4 py-3 mb-6 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-md shadow-lg cursor-pointer transform transition duration-300 hover:scale-105 hover:shadow-xl active:scale-95"
        >
          {profileImage ? profileImage.name : "Choose File"}
        </label>

        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 transition flex justify-center items-center"
          disabled={loading}
        >
          {loading ? <Spinner /> : "Sign Up"} {/* 👈 Spinner ya text */}
        </button>

        <p className="mt-4 text-center text-gray-600">
          Already have an account?{" "}
          <button
            type="button"
            onClick={() => navigate("/login")}
            className="text-blue-600 hover:underline"
          >
            Login
          </button>
        </p>
      </form>
    </div>
  );
}
