import Notification from "../models/notificationSchema.js";

// Get all notifications for a user
export const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .populate("sender", "name profileImage");
    res.json(notifications);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch notifications" });
  }
};

// Create a new notification
export const createNotification = async (req, res) => {
  try {
    console.table(req.body);
    const { type, sender, user, message } = req.body;

    // 🔹 Required fields validation
    if (!user || !sender || !message) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // 🔹 Create notification document
    const notification = await Notification.create({
      type,
      sender,
      user,
      message,
    });

    // 🔹 Populate sender's name and profileImage for frontend
    await notification.populate("sender", "name profileImage");

    // 🔹 Save notification
    await notification.save();

    // 🔹 Emit socket event to receiver
    if (req.io) {
      req.io.to(user.toString()).emit("newNotification", notification);
      console.log("New notification ye h:", notification);
    }

    // 🔹 Return created notification
    res.status(201).json(notification);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Notification validation failed", errors: err.errors });
  }
};

// Mark notifications as read
export const markAsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      { user: req.user._id, read: false },
      { $set: { read: true } }
    );
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to mark notifications as read" });
  }
};
