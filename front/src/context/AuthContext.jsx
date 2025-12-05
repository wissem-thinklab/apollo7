import { createContext, useState, useEffect } from "react";
import { useSocketContext } from "./SocketContext";
import { useContext } from "react";
import { useNavigate } from "react-router-dom";

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const { socket } = useSocketContext()
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    
    const login = async (username, password) => {
        return new Promise((resolve, reject) => {
            setLoading(true);

            // Set up a one-time listener for the login response
            const handleLoginResult = (res) => {
                if (res.success && res.token) {
                    const token = res.token;
                    localStorage.setItem("token", token);
                    // Update socket auth and reconnect with the new token
                    socket.auth = { token };
                    socket.disconnect().connect(); // This is important to reinitialize the connection with the new token
                    setIsAuthenticated(true);
                    navigate('/game');
                    resolve(res);
                } else {
                    const error = res.error || 'Login failed';
                    console.error(error);
                    reject(new Error(error));
                }
                setLoading(false);
                // Clean up the listener after it's been called
                socket.off('loginResult', handleLoginResult);
            };

            // Set up the listener before emitting the login attempt
            socket.on('loginResult', handleLoginResult);

            // Emit the login attempt
            socket.emit('loginAttempt', { username, password });
        });
    };

    const verifyToken = async () => {
        const token = localStorage.getItem("token");
        if (!token) {
            setIsAuthenticated(false);
            return false;
        }

        return new Promise((resolve) => {
            socket.emit('verifyToken', { token });
            socket.once('tokenVerified', (res) => {
                setIsAuthenticated(res.valid);
                resolve(res.valid);
            });
        });
    };

    const logout = () => {
        localStorage.removeItem("token");
        navigate('/login')
    };

    return (
        <AuthContext.Provider value={{ loading, login, logout, isAuthenticated, verifyToken }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuthContext = () => useContext(AuthContext)