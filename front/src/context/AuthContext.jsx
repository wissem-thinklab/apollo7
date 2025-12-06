import { createContext, useState, useEffect, useContext } from 'react';
import { io } from 'socket.io-client';
import { login, register } from '../services/auth';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [socket, setSocket] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  // Initialize socket connection when user is authenticated
  useEffect(() => {
    if (token && !socket) {
      const newSocket = io('http://localhost:3000/socket.io', {
        auth: { token },
        withCredentials: true
      });
      setSocket(newSocket);
      
      return () => newSocket.close();
    }
  }, [token]);

  const handleLogin = async (username, password) => {
    try {
      const data = await login(username, password);
      localStorage.setItem('token', data.token);
      setToken(data.token);
      setUser(data.user);
      console.log(data)
      setIsAuthenticated(true);
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Login failed' };
    }
  };

  const handleRegister = async (username, password) => {
    try {
      const data = await register(username, password);
      localStorage.setItem('token', data.token);
      setToken(data.token);
      setUser(data.user);
      console.log(data)
      setIsAuthenticated(true);
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Registration failed' };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    if (socket) {
      socket.disconnect();
      setSocket(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, socket, login: handleLogin, register: handleRegister, logout, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuthContext = () => useContext(AuthContext)