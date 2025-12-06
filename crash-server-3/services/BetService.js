// BetService.js
const userService = require('./UserService');
const Bet = require('../models/Bet');
const User = require('../models/User');

// new game = GameService()
class BetService {
  async updateUserBalance(userId, newBalance) {
    try {
      const user = await User.findById(userId);
      if (!user) {
        console.error('User not found');
        return false;
      }
      await user.updateBalance(newBalance);
      return true;
    } catch (error) {
      console.error('Error updating user balance:', error);
      return false;
    }
  }
  async placeBetCurrent(socket, { panel, amount, autoCashout }, gameState = { state: 'waiting' }) {
    const player = userService.getPlayer(socket.id);
    if (!player || amount <= 0 || amount > player.balance || gameState.state === 'starting') return false;
    if (player.bets[panel].active) return false;

    const newBalance = player.balance - amount;

    if (player.userId) {
      const success = await this.updateUserBalance(player.userId, newBalance);
      if (!success) {
        console.error('Failed to update balance in database');
        return false;
      }
    }


    // console.log("Player", player.userId, " Place bet :", panel, amount, autoCashout, " For a game ", global.game ? global.game.currentRoundId : 'undefined', "MongoDB Round ID:", global.game && global.game.currentRoundMongoId ? global.game.currentRoundMongoId : 'not available');
    player.balance = newBalance;
    player.bets[panel] = {
      amount,
      autoCashoutAt: autoCashout >= 1.01 ? autoCashout : null,
      active: true,
      cashedOut: false,
      cashoutMultiplier: 0
    };
    player.pending[panel] = { amount: 0, autoCashoutAt: null };

    // Save bet to database
    this.saveBetToDatabase(player, panel, amount, autoCashout, global.game ? global.game.currentRoundId : 0, global.game && global.game.currentRoundMongoId ? global.game.currentRoundMongoId : null);
    socket.emit('betPlaced', { success: true})
    socket.emit('updatePlayer', player);
    return true;
  }

  async placeBetNext(socket, { panel, amount, autoCashout }) {
    const player = userService.getPlayer(socket.id);
    if (!player || amount <= 0 || amount > player.balance) return false;
    if (player.pending[panel].amount > 0) return false;

    const newBalance = player.balance - amount;

    if (player.userId) {
      const success = await this.updateUserBalance(player.userId, newBalance);
      if (!success) {
        console.error('Failed to update balance in database');
        return false;
      }
    }

    player.balance = newBalance;
    player.pending[panel] = {
      amount,
      autoCashoutAt: autoCashout >= 1.01 ? autoCashout : null
    };

    socket.emit('updatePlayer', player);
    return true;
  }

  // In BetService.js
  async cancelCurrent(socket, data, gameState = { state: 'waiting' }) {
    const player = userService.getPlayer(socket.id);
    const panel = typeof data === 'object' ? data.panel : data;

    // Add proper null checks
    if (!player || !player.bets || !player.bets[panel]) {
      // console.log('No active bet found for panel', panel);
      return false;
    }

    // console.log('Cancelling bet for panel:', panel, 'Player bets:', player.bets);

    // Check if bet is active and can be cancelled
    if (!player.bets[panel].active || gameState.state === 'starting') {
      // console.log('Bet is not active or game is starting');
      return false;
    }

    // Calculate new balance after refund
    const refundAmount = player.bets[panel].amount;
    const newBalance = player.balance + refundAmount;

    // Update balance in database if user is logged in
    if (player.userId) {
      const success = await this.updateUserBalance(player.userId, newBalance);
      if (!success) {
        console.error('Failed to update balance in database during bet cancellation');
        return false;
      }
    }

    // Update local player balance
    player.balance = newBalance;

    // Reset the bet
    player.bets[panel] = {
      amount: 0,
      autoCashoutAt: null,
      active: false,
      cashedOut: false,
      cashoutMultiplier: 0
    };

    // Update bet in database to mark as cancelled
    this.updateBetInDatabase(player.userId || player.id, panel, global.game ? global.game.currentRoundId : 0, {
      active: false,
      cancelled: true
    });

    // Notify the client
    socket.emit('updatePlayer', player);
    return true;
  }

  async cancelNextBet(socket, panel) {
    const player = userService.getPlayer(socket.id);
    if (!player || player.pending[panel].amount <= 0) return false;

    const newBalance = player.balance + player.pending[panel].amount;

    // Update balance in database if user is logged in
    if (player.userId) {
      const success = await this.updateUserBalance(player.userId, newBalance);
      if (!success) {
        console.error('Failed to update balance in database during bet cancellation');
        return false;
      }
    }

    player.balance = newBalance;
    player.pending[panel] = { amount: 0, autoCashoutAt: null };

    socket.emit('updatePlayer', player);
    return true;
  }

  async cashout(socket, panel, multiplier) {
    // console.log(`Cashout requested - Panel: ${panel}, Multiplier: ${multiplier}`);
    const player = userService.getPlayer(socket.id);
    if (!player || !player.bets || !player.bets[panel]) {
      // console.log('Cashout failed - Invalid player or bet');
      return false;
    }
    const bet = player.bets[panel];
    if (!bet || !bet.active || bet.cashedOut) {
      // console.log('Cashout failed - Bet not active or already cashed out');
      return false;
    }

    // console.log(`Processing cashout for bet:`, bet);

    const win = bet.amount * multiplier;
    const newBalance = player.balance + win;

    // Update balance in database if user is logged in
    if (player.userId) {
      const success = await this.updateUserBalance(player.userId, newBalance);
      if (!success) {
        console.error('Failed to update balance in database during cashout');
        return false;
      }
    }

    // Update local player balance
    player.balance = newBalance;
    bet.cashedOut = true;
    bet.cashoutMultiplier = multiplier;

    // Update bet in database with cashout details
    this.updateBetInDatabase(player.userId || player.id, panel, global.game ? global.game.currentRoundId : 0, {
      cashedOut: true,
      cashoutMultiplier: multiplier,
      win: win,
      active: false
    });

    socket.emit('cashedOut', { panel, win, multiplier, auto: false });
    socket.emit('updatePlayer', player);
    return true;
  }

  processAutoCashouts(multiplier, io) {
    for (const [id, player] of userService.getAllPlayers()) {
      for (let panel = 1; panel <= 2; panel++) {
        const bet = player.bets[panel];
        if (bet.active && !bet.cashedOut && bet.autoCashoutAt && multiplier >= bet.autoCashoutAt) {
          this.cashout({ id, emit: io.to(id).emit.bind(io.to(id)) }, panel, bet.autoCashoutAt);
          io.to(id).emit('cashedOut', { panel, win: bet.amount * bet.autoCashoutAt, multiplier: bet.autoCashoutAt, auto: true });
        }
      }
    }
  }

  activatePendingBets() {
    for (const [id, player] of userService.getAllPlayers()) {
      for (let panel = 1; panel <= 2; panel++) {
        if (player.pending[panel].amount > 0) {
          player.bets[panel] = {
            amount: player.pending[panel].amount,
            autoCashoutAt: player.pending[panel].autoCashoutAt,
            active: true,
            cashedOut: false,
            cashoutMultiplier: 0
          };
          player.pending[panel] = { amount: 0, autoCashoutAt: null };
          // Save pending bet to database when activated
          this.saveBetToDatabase(player, panel, player.bets[panel].amount, player.bets[panel].autoCashoutAt, global.game ? global.game.currentRoundId : 0, global.game && global.game.currentRoundMongoId ? global.game.currentRoundMongoId : null);
        } else {
          player.bets[panel] = { amount: 0, autoCashoutAt: null, active: false, cashedOut: false, cashoutMultiplier: 0 };
        }
      }
    }
  }

  saveBetToDatabase(player, panel, amount, autoCashout, roundId, roundMongoId) {
    const bet = new Bet({
      userId: player.userId || player.id, // Use database userId if available
      roundId: roundId,
      roundMongoId: roundMongoId || null, // Store MongoDB round ID if available
      panel: panel,
      amount: amount,
      autoCashoutAt: autoCashout >= 1.01 ? autoCashout : null
    });

    bet.save()
      // .then(() => console.log(`Bet saved for user ${player.userId || player.id} on panel ${panel} for round ${roundId}`))
      .catch(err => console.error('Error saving bet:', err));
  }

  updateBetInDatabase(userId, panel, roundId, updates) {
    Bet.findOneAndUpdate(
      { userId: userId, panel: panel, roundId: roundId, active: true },
      { $set: updates },
      { new: true }
    )
      .then(updatedBet => {
        if (updatedBet) {
          // console.log(`Bet updated for user ${userId} on panel ${panel} for round ${roundId}`);
        }
      })
      .catch(err => console.error('Error updating bet:', err));
  }
}

module.exports = new BetService();