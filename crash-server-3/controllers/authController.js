const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const UserService = require('../services/UserService');
const { JWT_SECRET } = require('../middleware/auth');

// Handle user login
const handleLogin = async (socket, data, io) => {
  try {
    let user = await User.findOne({ username: data.username });
    
    if (!user) {
      // Create new user
      const hashedPassword = await bcrypt.hash(data.password, 10);
      user = new User({ 
        username: data.username, 
        password: hashedPassword 
      });
      await user.save();
      
      // Generate JWT for the new user
      const token = jwt.sign({ 
        userId: user._id, 
        username: user.username 
      }, JWT_SECRET, { expiresIn: '1h' });
      
      // Add player to the game
      const player = UserService.addPlayer(socket, user);
      
      // Emit success with token and user data
      socket.emit('loginResult', { 
        success: true, 
        token,
        isNewUser: true
      });
      socket.emit('updatePlayer', player);
      socket.emit('gameState', { 
        state: global.game.state, 
        multiplier: global.game.multiplier, 
        timeLeft: global.game.timeLeft, 
        roundId: global.game.currentRoundId 
      });
      UserService.broadcastUserList(io);
      global.game.emitCrashHistory();
      return;
    }

    // Existing user flow
    const match = await bcrypt.compare(data.password, user.password);
    if (match) {
      const token = jwt.sign({ 
        userId: user._id, 
        username: user.username 
      }, JWT_SECRET, { expiresIn: '1h' });
      
      const player = UserService.addPlayer(socket, user);
      socket.emit('loginResult', { 
        success: true, 
        token,
        isNewUser: false
      });
      socket.emit('updatePlayer', player);
      socket.emit('gameState', { 
        state: global.game.state, 
        multiplier: global.game.multiplier, 
        timeLeft: global.game.timeLeft, 
        roundId: global.game.currentRoundId 
      });
      UserService.broadcastUserList(io);
      global.game.emitCrashHistory();
    } else {
      socket.emit('loginResult', { 
        success: false,
        message: 'Invalid credentials'
      });
    }
  } catch (err) {
    console.error('Login error:', err);
    socket.emit('loginResult', { 
      success: false,
      message: 'An error occurred during login'
    });
  }
};

// Handle token verification on page reload
const handleTokenVerification = async (socket, data, io) => {
  try {
    const decoded = jwt.verify(data.token, JWT_SECRET);
    let user = UserService.getPlayer(socket.id);
    if (decoded) {
      if (!user) {
        // Re-add user to session if not found
        const dbUser = await User.findById(decoded.userId);
        if (dbUser) {
          user = UserService.addPlayer(socket, dbUser);
          socket.emit('tokenVerified', { valid: true });
          socket.emit('updatePlayer', user);
          socket.emit('gameState', { state: global.game.state, multiplier: global.game.multiplier, timeLeft: global.game.timeLeft, roundId: global.game.currentRoundId });
          UserService.broadcastUserList(io);
          // Emit crash history on successful token verification
          global.game.emitCrashHistory();
        } else {
          socket.emit('tokenVerified', { valid: false });
        }
      } else {
        socket.emit('tokenVerified', { valid: true });
        socket.emit('updatePlayer', user);
        socket.emit('gameState', { state: global.game.state, multiplier: global.game.multiplier, timeLeft: global.game.timeLeft, roundId: global.game.currentRoundId });
        UserService.broadcastUserList(io);
        // Emit crash history on successful token verification
        global.game.emitCrashHistory();
      }
    } else {
      socket.emit('tokenVerified', { valid: false });
    }
  } catch (err) {
    console.error('Token verification error on reload:', err);
    socket.emit('tokenVerified', { valid: false });
  }
};

module.exports = { handleLogin, handleTokenVerification };
