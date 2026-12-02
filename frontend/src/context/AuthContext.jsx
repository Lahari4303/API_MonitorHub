import { createContext, useContext, useState } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(
    () => JSON.parse(localStorage.getItem("user")) || null
  );

  const login = async (email, password) => {
    const response = await api.post("/auth/login", { email, password });

    const { token, user: loggedInUser } = response.data;

    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(loggedInUser));
    setUser(loggedInUser);

    return response.data;
  };

  const register = async (name, email, password) => {
    const response = await api.post("/auth/register", {
      name,
      email,
      password,
    });

    return response.data;
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  const updateProfile = async (name, email) => {
  const response = await api.put("/auth/profile", {
    name,
    email,
  });

  const updatedUser = response.data.user;
  localStorage.setItem("user", JSON.stringify(updatedUser));    // Update localStorage
  setUser(updatedUser);        // Update application-wide user state

  return response.data;
};

  return (
    <AuthContext.Provider  value={{ user, login, register, logout, updateProfile }}>
  {children}
</AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);