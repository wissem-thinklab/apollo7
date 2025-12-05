// Socket initialization and authentication handling
function initializeSocket() {
    const token = localStorage.getItem('jwtToken');
    const socket = io({
        auth: {
            token: token || ''
        },
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000
    });

    // Connection event handlers
    socket.on('connect', () => {
        console.log('Connected to server');
        const token = localStorage.getItem('jwtToken');
        if (token) {
            socket.emit('verifyToken', { token });
        }
    });

    socket.on('connect_error', (err) => {
        console.error('Connection error:', err);
        if (err.message === 'Authentication failed') {
            localStorage.removeItem('jwtToken');
            document.getElementById('loginScreen').style.display = 'block';
            document.getElementById('gameScreen').style.display = 'none';
        }
    });

    socket.on('crashHistory', function(history) {
    const list = document.getElementById('historyList');
    list.innerHTML = '';
    history.forEach(round => {
        const div = document.createElement('div');
        div.style.padding = '5px';
        div.style.borderRadius = '5px';
        div.style.background = round.crashPoint >= 2 ? 'rgba(0, 255, 0, 0.3)' : 'rgba(255, 0, 0, 0.3)';
        div.style.color = round.crashPoint >= 2 ? '#0f0' : '#f44';
        div.textContent = `${round.crashPoint.toFixed(2)}x`;
        list.appendChild(div);
    });
});

socket.on('updateUserList', function(userList) {
    const list = document.getElementById('userList');
    list.innerHTML = '';
    userList.forEach(user => {
        const li = document.createElement('li');
        li.textContent = user.username || user.id;
        li.style.padding = '5px';
        li.style.borderBottom = '1px solid #444';
        list.appendChild(li);
    });
});

socket.on('updatePlayer', function(p) {
    Object.assign(player, p);
    updateUI();
    
    // If balance was updated, you might want to show a notification
    if (p.balance !== player.balance) {
        const diff = p.balance - player.balance;
        if (diff > 0) {
            showNotification(`+${diff.toFixed(2)} added to your balance!`, 'success');
        }
    }
});

// Add this helper function
function showNotification(message, type = 'info') {
    // Implement your notification system here
    // This could be a toast notification or an alert
    console.log(`[${type}] ${message}`);
    alert(`[${type.toUpperCase()}] ${message}`);
}

    return socket;
}

// Update socket token and reconnect
function updateSocketToken(newToken) {
    if (socket) {
        localStorage.setItem('jwtToken', newToken);
        socket.auth.token = newToken;
        socket.disconnect().connect();
    }
}

// Initialize the socket
let socket = initializeSocket();

// Game state and player data
const game = { state: 'waiting', multiplier: 1.00, timeLeft: 0, roundId: 0 };
const player = { balance: 0, bets: { 1: {}, 2: {} }, pending: { 1: {}, 2: {} } };

// DOM elements cache
const els = {
    balance: document.getElementById('balance'),
    mult: document.getElementById('multiplier'),
    status: document.getElementById('status'),
    bet1: document.getElementById('bet1'),
    bet2: document.getElementById('bet2'),
    auto1: document.getElementById('auto1'),
    auto2: document.getElementById('auto2'),
    btn1: document.getElementById('btn1'),
    btn2: document.getElementById('btn2')
};

// Check for existing token on page load
window.onload = function() {
    const token = localStorage.getItem('jwtToken');
    if (token) {
        socket.emit('verifyToken', { token });
    }
};

// Login handling
function attemptLogin() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    if (username && password) {
        document.getElementById('loginError').style.display = 'none';
        socket.emit('loginAttempt', { username, password });
    }
}

// Socket event handlers
socket.on('tokenVerified', function(result) {
    if (result.valid) {
        document.getElementById('loginScreen').style.display = 'none';
        document.getElementById('gameScreen').style.display = 'block';
        // Request game state update
        socket.emit('getGameState');
    } else {
        localStorage.removeItem('jwtToken');
        document.getElementById('loginScreen').style.display = 'block';
        document.getElementById('gameScreen').style.display = 'none';
    }
});

socket.on('loginResult', function(result) {
    if (result.success) {
        updateSocketToken(result.token);
        document.getElementById('loginScreen').style.display = 'none';
        document.getElementById('gameScreen').style.display = 'block';
    } else {
        document.getElementById('loginError').style.display = 'block';
    }
});

// Game state updates
socket.on('gameState', function(data) {
    Object.assign(game, data);
    updateUI();
});

socket.on('updatePlayer', function(p) {
    Object.assign(player, p);
    updateUI();
});

socket.on('cashedOut', function(data) {
    alert(`Bet #${data.panel} ${data.auto ? 'AUTO ' : ''}CASHED OUT!\n+${data.win.toFixed(2)} @ ${data.multiplier.toFixed(2)}x`);
});

// UI Update functions
function updateUI() {
    // Update balance
    els.balance.textContent = `Balance: ${player.balance.toFixed(2)}`;
    
    // Update multiplier display
    els.mult.textContent = game.multiplier.toFixed(2) + 'x';
    els.mult.className = game.multiplier >= 2 ? 'green' : '';
    if (game.state === 'crashed') els.mult.classList.add('red');
    
    // Update status
    els.status.textContent = {
        waiting: `Waiting • ${game.timeLeft}s`,
        starting: `Starting in ${game.timeLeft}s`,
        ingame: 'LIVE',
        crashed: `Crashed @ ${game.multiplier.toFixed(2)}x`
    }[game.state] || 'Connecting...';

    // Update buttons
    updateButton(1);
    updateButton(2);
}

function updateButton(panelId) {
    const btn = panelId === 1 ? els.btn1 : els.btn2;
    const bet = player.bets[panelId];
    const pending = player.pending[panelId];
    
    const canCashout = bet && bet.active && !bet.cashedOut && game.state === 'ingame';
    const canCancelCurrent = bet && bet.active && !bet.cashedOut && game.state !== 'ingame';
    const hasPending = pending && pending.amount > 0;
    const canBetNow = game.state === 'waiting' || game.state === 'starting';
    
    if (canCashout) {
        btn.textContent = 'CASH OUT';
        btn.style.background = 'linear-gradient(135deg, #ff4444, #ff0000)';
        btn.onclick = () => socket.emit('cashout', { panel: panelId });
    } else if (canCancelCurrent) {
        btn.textContent = 'CANCEL BET';
        btn.style.background = 'linear-gradient(135deg, #ffaa00, #ff7700)';
        btn.onclick = () => {
            console.log('Cancelling bet for panel:', panelId);
            socket.emit('cancelBet', { panel: panelId });  // Make sure we're sending an object
        };
    } else if (hasPending) {
        btn.textContent = 'CANCEL NEXT BET';
        btn.style.background = 'linear-gradient(135deg, #ffaa00, #ff7700)';
        btn.onclick = () => socket.emit('cancelNextBet', { panel: panelId });
    } else {
        const amt = panelId === 1 ? els.bet1.value : els.bet2.value;
        btn.textContent = `BET ${amt}`;
        btn.style.background = 'linear-gradient(135deg, #00aa00, #007700)';
        btn.onclick = () => {
            if (canBetNow) {
                socket.emit('placeBetCurrent', { 
                    panel: panelId, 
                    amount: parseFloat(amt),
                    autoCashout: parseFloat(panelId === 1 ? els.auto1.value : els.auto2.value) || null
                });
            } else {
                socket.emit('placeBetNext', { 
                    panel: panelId, 
                    amount: parseFloat(amt),
                    autoCashout: parseFloat(panelId === 1 ? els.auto1.value : els.auto2.value) || null
                });
            }
        };
    }
}

// Input validation
[els.bet1, els.bet2, els.auto1, els.auto2].forEach(input => {
    input.addEventListener('input', function() {
        const value = parseFloat(this.value);
        if (isNaN(value) || value < 0) {
            this.value = '';
        } else {
            this.value = value.toFixed(2);
        }
        updateUI();
    });
});

// Initial UI update
updateUI();