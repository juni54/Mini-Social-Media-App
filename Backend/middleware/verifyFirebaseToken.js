import { admin } from '../utils/firebase.js';


export const verifyFirebaseToken = async (req, res, next) => {
  const token = req.headers.authorization?.split('Bearer ')[1];

  if (!token) {
    return res.status(401).json({ error: "No token Junaid" });
  }

  try {
    const decoded = await admin.auth().verifyIdToken(token);
    req.user = decoded; // You can access uid/email now
    next();
  } catch (error) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
};

