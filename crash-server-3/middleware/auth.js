import jwt from 'jsonwebtoken';
import UserService from '../services/UserService.js';
import dotenv from "dotenv";
dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET;

// Socket.IO middleware for token verification
 const socketAuth = (socket, next) => {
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

export const httpAuth = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'No token provided' });
    }
    
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    console.error('Token verification error:', error);
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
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

export { socketAuth, verifyToken, JWT_SECRET };
