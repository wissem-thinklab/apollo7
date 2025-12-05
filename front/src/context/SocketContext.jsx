import { useEffect } from "react";
import { useContext } from "react";
import { createContext, useState } from "react";
import io from "socket.io-client"

export const SocketContext = createContext(null)
export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL;
console.log(SOCKET_URL)
export const SocketProvider = ({ children }) => {
    const [connected, setConnected] = useState(false)
    const [socket, setSocket] = useState(null)
    
    useEffect(() => {
        const token = localStorage.getItem('token');
        const newSocket = io(SOCKET_URL, {
            path: "/socket.io",
            auth: token ? { token } : null,
            reconnection: true,
            reconnectionAttempts: 5,
            reconnectionDelay: 1000,
        });
        newSocket.on("connect", () => {
            console.log("Socket connected");
            setConnected(true);
        });

        newSocket.on("disconnect", () => {
            console.log("Socket disconnected");
            setConnected(false);
        });

        newSocket.on('connect_error', (error) => {
            console.error('Connection error:', error);
        });

        // Clean up on component unmount
        setSocket(newSocket)
        
        return () => {
            newSocket.disconnect();
        };

    }, [])
    return (
        <SocketContext.Provider value={{ socket, connected }}>
            {children}
        </SocketContext.Provider>
    )
}

export const useSocketContext = () => useContext(SocketContext)