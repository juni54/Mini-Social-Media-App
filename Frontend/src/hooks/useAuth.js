import { useEffect, useState } from "react";
import { getJSON } from "../api/axiosConfig";  // yahan getJSON import kar rahe hain

const useAuth = () => {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await getJSON("/me");  // getJSON helper se request
        setUser(res.data.user); 
        console.log("user ka data useAuth sy:", res.data.user);          // backend se user object milega
      } catch (err) {
        setUser(null);
      } finally {
        setAuthLoading(false);
      }
    };

    fetchUser();
  }, []);
const logout = () => setUser(null);

  return { user, authLoading, logout };
};

export default useAuth;
