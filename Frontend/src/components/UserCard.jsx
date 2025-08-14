// src/components/UserCard.jsx


export default function UserCard({ user, onAdd, onRemove, onAccept }) {
  // user: { _id, name, email, profileImage }
  return (
    <div className="p-3 border rounded flex items-center gap-3">
      <img src={user.profileImage || "/default.png"} alt={user.name} style={{ width:48, height:48, borderRadius: "50%", objectFit:"cover" }} />
      <div className="flex-1">
        <div className="font-semibold">{user.name}</div>
        <div className="text-sm text-gray-500">{user.email}</div>
      </div>
      {onAdd && <button onClick={() => onAdd(user._id)} className="px-3 py-1 bg-blue-500 text-white rounded">Add</button>}
      {onAccept && <button onClick={() => onAccept(user._id)} className="px-3 py-1 bg-green-500 text-white rounded">Accept</button>}
      {onRemove && <button onClick={() => onRemove(user._id)} className="px-3 py-1 bg-red-500 text-white rounded">Remove</button>}
    </div>
  );
}
