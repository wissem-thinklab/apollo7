// server.js
import dotenv from "dotenv";
dotenv.config();

import express from 'express';
import http from 'http';
import { Server } from "socket.io";
import cookieParser from 'cookie-parser';
import cors from 'cors';

import { connectDB } from "./config/db.js";
import UserService from './services/UserService.js';
import GameService from './services/GameService.js';
import { socketAuth } from './middleware/auth.js';
import { handleLogin, handleTokenVerification } from './controllers/authController.js';
import { handleGameActions } from './controllers/gameController.js';
import betRoutes from './routes/bets.js';
import authRoutes from "./routes/auth.js";

const app = express();
const server = http.createServer(app);

// CORS configuration
const corsOptions = {
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};

// Apply CORS middleware
app.use(cors(corsOptions));

// Additional CORS headers
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', process.env.FRONTEND_URL || 'http://localhost:5173');
  res.header('Access-Control-Allow-Credentials', 'true');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// Initialize express middleware
app.use(express.json());
app.use(cookieParser());
app.use(express.static('public'));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/bets', betRoutes);

// Initialize Socket.IO with CORS
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true
  },
  path: '/socket.io'
});

// Connect to database
connectDB();

// Initialize game
const game = new GameService(io);
global.game = game; // Temporary global to access game state in controllers

// Apply authentication middleware to Socket.IO
io.use(socketAuth);

// Socket connection handler
io.on('connection', (socket) => {
  // Handle authentication events
  socket.on('loginAttempt', (data) => handleLogin(socket, data, io));
  socket.on('verifyToken', (data) => handleTokenVerification(socket, data, io));
  
  // Handle game actions
  handleGameActions(socket, io);
  
  socket.on('disconnect', () => {
    UserService.removePlayer(socket.id);
    UserService.broadcastUserList(io);
  });
});

// Start the game
setTimeout(() => game.startWaitingPhase(), 2000);

// Start the server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:5173'}`);
});