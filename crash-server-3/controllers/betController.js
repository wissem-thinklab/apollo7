const BetService = require('../services/BetService');
const { verifyToken } = require('../middleware/auth');

// Handle bet placement for current round
const handlePlaceBetCurrent = (socket, data, io) => {
  if (verifyToken(socket)) {
    BetService.placeBetCurrent(socket, data, { state: global.game.state, roundId: global.game.currentRoundId });
  } else {
    socket.emit('error', { message: 'Authentication failed. Please log in again.' });
  }
};

// Handle bet placement for next round
const handlePlaceBetNext = (socket, data, io) => {
  if (verifyToken(socket)) {
    BetService.placeBetNext(socket, data);
  } else {
    socket.emit('error', { message: 'Authentication failed. Please log in again.' });
  }
};

// Handle bet cancellation for current round
const handleCancelBet = (socket, data, io) => {
  console.log("DATA from bet controller", data)
  if (verifyToken(socket)) {
    BetService.cancelCurrent(socket, data, { state: global.game.state });
  } else {
    socket.emit('error', { message: 'Authentication failed. Please log in again.' });
  }
};

// Handle bet cancellation for next round
const handleCancelNextBet = (socket, data, io) => {
  if (verifyToken(socket)) {
    BetService.cancelNextBet(socket, data.panel);
  } else {
    socket.emit('error', { message: 'Authentication failed. Please log in again.' });
  }
};

// Handle cashout for a bet
const handleCashout = (socket, panelId, io) => {
    if (verifyToken(socket)) {
        // Handle both cases: panelId as number or {panel: number}
        const panel = typeof panelId === 'object' ? panelId.panel : panelId;
        BetService.cashout(socket, panel, global.game.multiplier);
    } else {
        socket.emit('error', { message: 'Authentication failed. Please log in again.' });
    }
};

// Register bet-related socket event handlers
const handleBetActions = (socket, io) => {
  socket.on('placeBetCurrent', (data) => handlePlaceBetCurrent(socket, data, io));
  socket.on('placeBetNext', (data) => handlePlaceBetNext(socket, data, io));
  socket.on('cancelBet', (data) => handleCancelBet(socket, data, io));
  socket.on('cancelNextBet', (data) => handleCancelNextBet(socket, data, io));
  socket.on('cashout', (data) => handleCashout(socket, data, io));
};

module.exports = { handleBetActions };
