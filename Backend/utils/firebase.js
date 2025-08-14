import admin from "firebase-admin";
import serviceAccount from "./firebaseKey.js";

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

export {admin};
