// backend/controllers/friendController.js
import Mern1 from "../models/userSchema.js";

export const sendFriendRequest = async (req, res) => {
  try {
    const senderId = req.user.id;
    const targetId = req.params.id;
    if (senderId === targetId) return res.status(400).json({ message: "Cannot send request to yourself" });

    const target = await Mern1.findById(targetId);
    const sender = await Mern1.findById(senderId);

    if (!target || !sender) return res.status(404).json({ message: "User not found" });

    // already friends?
    if (target.friends.includes(senderId)) {
      return res.status(400).json({ message: "Already friends" });
    }

    // already requested?
    if (target.friendRequests.includes(senderId)) {
      return res.status(400).json({ message: "Request already sent" });
    }

    target.friendRequests.push(senderId);
    await target.save();

    res.json({ message: "Friend request sent" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const acceptFriendRequest = async (req, res) => {
  try {
    const currentId = req.user.id; // the one who received request
    const senderId = req.params.id; // the requester

    const current = await Mern1.findById(currentId);
    const sender = await Mern1.findById(senderId);
    if (!current || !sender) return res.status(404).json({ message: "User not found" });

    // check request exists
    if (!current.friendRequests.includes(senderId)) {
      return res.status(400).json({ message: "No such friend request" });
    }

    // remove request
    current.friendRequests = current.friendRequests.filter(id => id.toString() !== senderId);
    // add each other as friends if not already
    if (!current.friends.includes(senderId)) current.friends.push(senderId);
    if (!sender.friends.includes(currentId)) sender.friends.push(currentId);

    await current.save();
    await sender.save();

    res.json({ message: "Friend request accepted" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const rejectFriendRequest = async (req, res) => {
  try {
    const currentId = req.user.id;
    const senderId = req.params.id;

    const current = await Mern1.findById(currentId);
    if (!current) return res.status(404).json({ message: "User not found" });

    current.friendRequests = current.friendRequests.filter(id => id.toString() !== senderId);
    await current.save();

    res.json({ message: "Friend request rejected" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const removeFriend = async (req, res) => {
  try {
    const currentId = req.user.id;
    const otherId = req.params.id;
    if (currentId === otherId) return res.status(400).json({ message: "Invalid" });

    const current = await Mern1.findById(currentId);
    const other = await Mern1.findById(otherId);
    if (!current || !other) return res.status(404).json({ message: "User not found" });

    current.friends = current.friends.filter(id => id.toString() !== otherId);
    other.friends = other.friends.filter(id => id.toString() !== currentId);

    await current.save();
    await other.save();

    res.json({ message: "Friend removed" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const getFriends = async (req, res) => {
  try {
    const user = await Mern1.findById(req.user.id).populate("friends", "name email profileImage");
    res.json({ friends: user.friends });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const getFriendRequests = async (req, res) => {
  try {
    const user = await Mern1.findById(req.user.id).populate("friendRequests", "name email profileImage");
    res.json({ requests: user.friendRequests });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// New function: getPeopleYouMayKnow
export const getPeopleYouMayKnow = async (req, res) => {
  try {
    const currentUser = await Mern1.findById(req.user.id);

    if (!currentUser) return res.status(404).json({ message: "User not found" });

    // Exclude current user, friends and pending requests (sent or received)
    const excludeIds = [
      req.user.id,
      ...currentUser.friends.map(id => id.toString()),
      ...currentUser.friendRequests.map(id => id.toString()),
    ];

    // Find users not in exclude list
    const suggestions = await Mern1.find({
      _id: { $nin: excludeIds }
    }).select("_id name email profileImage").limit(10); // limit suggestions to 10

    res.json({ suggestions });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
