// UserService.js
const autoBets = {
  1: { amount: 0, autoCashoutAt: null, active: false, cashedOut: false, cashoutMultiplier: 0 },
  2: { amount: 0, autoCashoutAt: null, active: false, cashedOut: false, cashoutMultiplier: 0 }
}
const autoPending = {
  1: { amount: 0, autoCashoutAt: null },
  2: { amount: 0, autoCashoutAt: null }
}
class UserService {
  constructor() {
    this.players = new Map(); // socket.id → player
  }

  addPlayer(socket, dbUser = null, bets = autoBets, pending = autoPending) {
    const player = {
      id: socket.id,
      userId: dbUser ? dbUser._id : null, // Store database userId
      username: dbUser ? dbUser.username : null,
      balance: dbUser ? dbUser.balance : 10000,
      bets,
      pending
    };
    this.players.set(socket.id, player);
    return player;
  }

  getPlayer(id) {
    // console.log("user will bet :",id)
    console.log("PLAYER :", this.players)
    return this.players.get(id);
  }
  removePlayer(id) { this.players.delete(id); }
  getAllPlayers() { return this.players; }
  broadcastUserList(io) {
    const userList = [];

    // Convert players map to array of player entries
    const players = Array.from(this.players.entries());

    // For each player, create entries for each of their panels
    players.forEach(([id, player]) => {
      const username = player.username || `Player ${id.slice(0, 4)}`;

      // Process Panel 1
      userList.push({
        id: `${id}_1`,
        username: `${username} - Panel 1`,
        status: this.getPanelStatus(player, 1)
      });

      // Process Panel 2
      userList.push({
        id: `${id}_2`,
        username: `${username} - Panel 2`,
        status: this.getPanelStatus(player, 2)
      });
    });

    io.emit('updateUserList', userList);
  }

  // Helper method to get the status text for a panel
  getPanelStatus(player, panelNumber) {
    const panel = player.bets[panelNumber];
    const pendingPanel = player.pending[panelNumber];

    // Check for active bet
    if (panel.active) {
      if (panel.cashedOut) {
        return `Won ${(panel.amount * panel.cashoutMultiplier).toFixed(2)}`;
      } else {
        return `Bet ${panel.amount.toFixed(2)}`;
      }
    }
    // Check for pending bet
    else if (pendingPanel.amount > 0) {
      return `Pending ${pendingPanel.amount.toFixed(2)}`;
    }
    // Panel is idle
    return 'Idle';
  }
}

module.exports = new UserService();