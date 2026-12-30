import { createContext, useContext, useState, useEffect } from "react";
import { api } from "../services/api";
const AuthContext = createContext(null);
const API_URL = "http://localhost:3000";
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [roomMember, setRoomMember] = useState([]);
  const [isLoading, setLoading] = useState(true);
  useEffect(() => {
    fetch(`${API_URL}/auth/me`, { credentials: "include" })
      .then((res) => (res.ok ? res.json() : { user: null }))
      .then((data) => {
        setUser(data.user);
        console.log(data?.user);

        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const isAuthenticated = !!user;

  const login = async (email, password) => {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || "Invalid email or password");
    }
    setUser(data.user);
  };
  const register = async (name, email, password) => {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ name, email, password }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || "Invalid email or password");
    }

    setUser(data.user);
  };
  const logout = async () => {
    await fetch(`${API_URL}/auth/logout`, {
      method: "POST",
      credentials: "include",
    });
    setUser(null);
  };
  useEffect(() => {
    if (!isAuthenticated) return;
    const fetchUsers = async () => {
      const res = await api.get("/api/users");
      if (!res?.data?.success) return;
      setAllUsers(res?.data?.users);
    };
    fetchUsers();
  }, [isAuthenticated]);

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        users: allUsers,
        setAllUsers,
        login,
        register,
        logout,
        isLoading,
        isAuthenticated,
        roomMember,
        setRoomMember,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};
