const BetService = require('../services/BetService');
const UserService = require('../services/UserService');
const { verifyToken } = require('../middleware/auth');
const { handleBetActions } = require('./betController');

// Handle game actions
const handleGameActions = (socket, io) => {
  // Register bet-related actions from betController
  handleBetActions(socket, io);
  
  socket.on('disconnect', () => {
    UserService.removePlayer(socket.id);
    UserService.broadcastUserList(io);
  });
};

module.exports = { handleGameActions };
