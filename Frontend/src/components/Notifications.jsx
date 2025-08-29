import { useState } from "react";
import {
  FaComments,
 
} from "react-icons/fa";

export default function Notifications({ notifications }) {
 
  
  const [open, setOpen] = useState(false);

  // 🔹 Unread notifications ka count nikalo
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="relative">
      {/* Bell Icon */}
      <button onClick={() => setOpen(!open)} className="relative p-2 hover:bg-gray-100 rounded">
        <FaComments size={20} />
        {unreadCount > 0 && (
          <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full">
            {unreadCount}
          </span>
        )}       
      </button>              
       

      {/* Dropdown */}
      {open && (
        <div className="absolute right-0 mt-2 w-64 bg-white border shadow-lg z-50">
          {notifications.length === 0 ? (
            <p className="p-2 text-gray-500">No messages</p>
          ) : (
            notifications.map((n) => (
              <div 
          key={n._id} 
          className="flex items-center space-x-3 p-3 bg-gray-100 rounded-2xl shadow-sm"
        >
          {/* Sender profile */}
          <img 
            src={n.sender.profileImage || "/default.png"} 
            alt={n.sender.name} 
            className="w-10 h-10 rounded-full border"
          />

          {/* Message details */}
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-semibold">{n.sender.name}</span>
              <span className="text-xs text-gray-500">
                {new Date(n.createdAt).toLocaleTimeString()}
              </span>
            </div>
            <p className="text-gray-700">{n.message}</p>
          </div>
        </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
