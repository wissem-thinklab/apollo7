import jwt from 'jsonwebtoken';
import UserService from '../services/UserService.js';
import dotenv from "dotenv";
dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET;

// Socket.IO middleware for token verification
 const authMiddleware = (socket, next) => {
  const token = socket.handshake.auth.token;
  if (token) {
    jwt.verify(token, JWT_SECRET, (err, decoded) => {
      if (err) {
        console.error('Token verification error on connect:', err);
        socket.emit('error', { message: 'Authentication failed. Please log in again.' });
      } else {
        socket.decoded = decoded;
      }
    });
  }
  next(); // Allow connection regardless of token presence for login
};

// Function to verify token for specific actions
 const verifyToken = (socket) => {
  try {
    const token = socket.handshake.auth.token;
    if (!token) return false;
    const decoded = jwt.verify(token, JWT_SECRET);
    return decoded && UserService.getPlayer(socket.id);
  } catch (err) {
    console.error('Token verification error:', err);
    return false;
  }
};

export { authMiddleware, verifyToken, JWT_SECRET };
