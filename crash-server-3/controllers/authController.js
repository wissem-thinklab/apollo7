const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const UserService = require('../services/UserService');
const { JWT_SECRET } = require('../middleware/auth');
const Bet = require('../models/Bet');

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
    console.log('Password match:', match);
    console.log('Input password:', data.password);
    console.log('Stored hash:', user.password);

    // Optional: Generate a new hash for debugging
    const newHash = await bcrypt.hash(data.password, 10);
    console.log('New hash for input:', newHash);
    if (match) {
      const token = jwt.sign({
        userId: user._id,
        username: user.username
      }, JWT_SECRET, { expiresIn: '1h' });

      // const currentRoundId = global.game ? global.game.currentRoundId : 0;
      // const bets = await Bet.find({
      //   userId: user._id,
      //   roundId: currentRoundId,
      //   cashedOut: false,  // Only get active bets
      //   active: true
      // }).sort({ createdAt: -1 }).limit(2);  // Get max 2 bets (one per panel)

      // // Convert to the format expected by the frontend
      // const activeBets = {
      //   1: { amount: 0, autoCashoutAt: null, active: false, cashedOut: false, cashoutMultiplier: 0 },
      //   2: { amount: 0, autoCashoutAt: null, active: false, cashedOut: false, cashoutMultiplier: 0 }
      // };

      // bets.forEach(bet => {
      //   const panelNumber = bet.panel || 1; // Default to panel 1 if not specified
      //   activeBets[panelNumber] = {
      //     amount: bet.amount,
      //     autoCashoutAt: bet.autoCashoutAt,
      //     active: true,
      //     cashedOut: bet.cashedOut,
      //     cashoutMultiplier: bet.cashoutMultiplier || 0
      //   };
      // });

      // console.log("THIS USER BETS")
      const player = UserService.addPlayer(socket, user, activeBets);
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
