
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Signup from "./Signup";
import Login from "./Login";
import Profile from "./Profile";
import Dashboard from "./Dashboard";
import Home from "./Home";
import FeedPage from "./FeedPage";
import FriendsPage from "./FriendsPage";
import ChatPage from "./ChatPage";  
import GroupChat from "./GroupChat";
export default function App() {
  return (
    <>
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/profile" element={<Profile />} /> 
        <Route path="/dashboard" element={<Dashboard />} /> 
        <Route path="/feedpage" element={<FeedPage />} /> 
        <Route path="/friendspage" element={<FriendsPage />} /> 
        <Route path="/chatpage" element={<ChatPage />} /> 
        <Route path="/groupchat" element={<GroupChat />} /> 

         
      </Routes>
    </Router>
    <ToastContainer position="top-right" autoClose={800} />
    </>
  );
}
