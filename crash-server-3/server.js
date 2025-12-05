// server.js
import dotenv from "dotenv";
dotenv.config();

import express from 'express';
import http from 'http';
import { Server } from "socket.io";

import { connectDB } from "./config/db.js";
import UserService from './services/UserService.js';
import GameService from './services/GameService.js';
import { authMiddleware } from './middleware/auth.js';
import { handleLogin, handleTokenVerification } from './controllers/authController.js';
import { handleGameActions } from './controllers/gameController.js';

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL ||'http://localhost:5173',
    // origin: '*',
    methods: ['GET', 'POST'],
  },
  path: '/socket.io'
});

app.use(express.static('public'));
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
connectDB()

// Initialize game
const game = new GameService(io);
global.game = game; // Temporary global to access game state in controllers

// Apply authentication middleware
io.use(authMiddleware);

// Socket connection handler
io.on('connection', (socket) => {
  // console.log('Player connected:', socket.id);
  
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

server.listen(process.env.PORT || 3000, () => {
  console.log('PRO CRASH GAME LIVE → http://localhost:' + process.env.PORT);
});