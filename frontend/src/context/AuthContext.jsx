
import { createContext, useContext, useState } from "react";
import { loginUser } from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [token, setToken] = useState(
    () => localStorage.getItem("token")
  );

  async function login(credentials) {
    const response = await loginUser(credentials);

    const userData = response.data;
    const accessToken = userData.access_token;

    const loggedInUser = {
      id: userData.id,
      name: userData.name,
      email: userData.email,
    };

    localStorage.setItem("token", accessToken);
    localStorage.setItem("user", JSON.stringify(loggedInUser));

    setToken(accessToken);
    setUser(loggedInUser);

    return loggedInUser;
  }

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
