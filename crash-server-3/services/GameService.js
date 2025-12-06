// GameService.js
const userService = require('./UserService');
const betService = require('./BetService');
const Round = require('../models/Round');
const crypto = require('crypto');
const { generateServerSeed, generateHashedSeed, generateCrashPoint } = require('../utils/provablyFair');

class GameService {
  constructor(io) {
    this.io = io;
    this.state = 'waiting';
    this.multiplier = 1.00;
    this.crashPoint = 0;
    this.timeLeft = 10;
    this.currentRoundId = 0;
    this.currentRoundMongoId = null; // Initialize MongoDB ID
    this.initializeRoundId();
  }

  initializeRoundId() {
    Round.findOne().sort({ roundId: -1 }).exec()
      .then(lastRound => {
        if (lastRound) {
          this.currentRoundId = lastRound.roundId;
          // console.log(`Initialized round ID to ${this.currentRoundId} based on last database entry`);
        } else {
          // console.log('No previous rounds found, starting with round ID 0');
        }
      })
      .catch(err => {
        console.error('Error initializing round ID:', err);
      });
  }

  startWaitingPhase() {
    this.currentRoundId++;
    this.state = 'waiting';
    this.multiplier = 1.00;
    this.timeLeft = 60;

    // Create round in database at the start of waiting phase
    this.createRoundInDatabase();

    betService.activatePendingBets(); // ← NO MORE DOUBLE DEDUCTION!

    this.broadcastPlayerUpdates();
    this.io.emit('gameState', { state: this.state, multiplier: this.multiplier, timeLeft: this.timeLeft, roundId: this.currentRoundId });

    const timer = setInterval(() => {
      this.timeLeft--;
      this.io.emit('gameState', { state: this.state, multiplier: this.multiplier, timeLeft: this.timeLeft, roundId: this.currentRoundId });
      if (this.timeLeft <= 0) {
        clearInterval(timer);
        this.startStartingPhase();
      }
    }, 1000);
  }

  startStartingPhase() {
    this.state = 'starting';
    this.timeLeft = 2;
    this.io.emit('gameState', { state: this.state, multiplier: this.multiplier, timeLeft: this.timeLeft, roundId: this.currentRoundId });

    const timer = setInterval(() => {
      this.timeLeft--;
      this.io.emit('gameState', { state: this.state, multiplier: this.multiplier, timeLeft: this.timeLeft, roundId: this.currentRoundId });
      if (this.timeLeft <= 0) {
        clearInterval(timer);
        this.startInGamePhase();
      }
    }, 1000);
  }

  startInGamePhase() {
    this.state = 'ingame';
    this.crashPoint = this.generateCrashPoint();
    this.updateRoundData();
    this.multiplier = 1.00;
    this.io.emit('gameState', { state: this.state, multiplier: this.multiplier, roundId: this.currentRoundId });

    const k = 500;  // Base delay in ms
    const c = 1.5;  // Controls how quickly the speed increases

    const updateMultiplier = () => {
      this.multiplier = parseFloat((this.multiplier + 0.01).toFixed(2));
      betService.processAutoCashouts(this.multiplier, this.io);
      this.io.emit('gameState', { state: this.state, multiplier: this.multiplier, roundId: this.currentRoundId });

      if (this.multiplier < this.crashPoint) {
        const delay = k / Math.exp(this.multiplier / c);
        setTimeout(updateMultiplier, delay);
      } else {
        this.crash();
      }
    };

    // Start the first iteration
    const initialDelay = k / Math.exp(this.multiplier / c);
    setTimeout(updateMultiplier, initialDelay);
  }

  crash() {
    this.state = 'crashed';
    this.io.emit('crashed', { crashPoint: this.multiplier });
    this.updateRoundDataCrash();
    for (const [id, player] of userService.getAllPlayers()) {
      for (let panel = 1; panel <= 2; panel++) {
        if (player.bets[panel].active && !player.bets[panel].cashedOut) {
          player.bets[panel].amount = 0;
          player.bets[panel].active = false;
        }
      }
      this.io.to(id).emit('updatePlayer', player);
    }

    // Emit updated crash history after crash
    this.emitCrashHistory();
    setTimeout(() => this.startWaitingPhase(), 4000);
  }

  generateCrashPoint() {
    const serverSeed = generateServerSeed();
    const hashedSeed = generateHashedSeed(serverSeed);
    const crashPoint = generateCrashPoint(serverSeed, this.currentNonce);
    return crashPoint;
  }

  saveRoundData() {
    // Deprecated: Moved to createRoundInDatabase and updateRoundData
    // console.log('saveRoundData is deprecated');
  }

  createRoundInDatabase() {
    const round = new Round({
      roundId: this.currentRoundId,
      crashPoint: 0, // Initial value, will be updated later
      encryptedCrashPoint: '', // Initial value, will be updated later
      status: 'waiting'
    });

    round.save()
      .then(savedRound => {
        // console.log(`Round ${this.currentRoundId} created in database`);
        this.currentRoundMongoId = savedRound._id; // Store MongoDB ID for logging
      })
      .catch(err => console.error('Error creating round data:', err));

    // Emit updated crash history to clients
    this.emitCrashHistory();
  }

  updateRoundData() {
    const encryptionKey = process.env.ENCRYPTION_KEY || 'default-key'; // Replace with secure key in production
    const encryptedCrashPoint = crypto.createHmac('sha256', encryptionKey)
      .update(String(this.crashPoint))
      .digest('hex');

    Round.findOneAndUpdate(
      { roundId: this.currentRoundId },
      { $set: { encryptedCrashPoint: encryptedCrashPoint } },
      { new: true }
    )
      .then(updatedRound => {
        if (updatedRound) {
          // console.log(`Round ${this.currentRoundId} updated with crash point ${this.crashPoint}`);
        }
      })
      .catch(err => console.error('Error updating round data:', err));

    // Emit updated crash history to clients
    this.emitCrashHistory();
  }

  updateRoundDataCrash() {
    const encryptionKey = process.env.ENCRYPTION_KEY || 'default-key'; // Replace with secure key in production
    const encryptedCrashPoint = crypto.createHmac('sha256', encryptionKey)
      .update(String(this.crashPoint))
      .digest('hex');

    Round.findOneAndUpdate(
      { roundId: this.currentRoundId },
      { $set: { encryptedCrashPoint: encryptedCrashPoint, status: 'crashed', crashPoint: this.crashPoint } },
      { new: true }
    )
      .then(updatedRound => {
        if (updatedRound) {
          // console.log(`Round ${this.currentRoundId} updated with crash point ${this.crashPoint}`);
        }
      })
      .catch(err => console.error('Error updating round data:', err));

    // Emit updated crash history to clients
    this.emitCrashHistory();
  }

  emitCrashHistory() {
    Round.find({
      status: 'crashed'  // Only get completed rounds
    })
      .sort({ roundId: -1 })
      .limit(100)
      .then(rounds => {
        const history = rounds
          .filter(round => round.crashPoint)  // Ensure crashPoint exists
          .map(round => ({
            roundId: round.roundId,
            crashPoint: round.crashPoint
          }));
        this.io.emit('crashHistory', history);
      })
      .catch(err => console.error('Error fetching crash history:', err));
  }

  broadcastPlayerUpdates() {
    for (const [id, player] of userService.getAllPlayers()) {
      this.io.to(id).emit('updatePlayer', player);
    }
  }
}

module.exports = GameService;