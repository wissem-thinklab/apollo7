import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { useSocketContext } from "./SocketContext";
import { useGameContext } from "./GameContext";
import { useAuthContext } from "./AuthContext";
import WinningModal from "../components/modals/winning-modal";
import axios from 'axios';

export const BetContext = createContext(null)

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const BetProvider = ({ children }) => {
    const { socket, connected } = useSocketContext();
    const { game, player } = useGameContext();
    const { isAuthenticated } = useAuthContext();
    const [isSocketReady, setIsSocketReady] = useState(false);
    const [betHistory, setBetHistory] = useState([]);
    const [isLoadingBets, setIsLoadingBets] = useState(false);
    const [betError, setBetError] = useState(null);
    const [winningModal, setWinningModal] = useState({
        isOpen: false,
        amount: 0,
        multiplier: 0
    });

    // Add debug logs for socket connection
    useEffect(() => {
        if (socket) {
            console.log('Socket in BetProvider:', {
                connected: socket.connected,
                id: socket.id,
                active: socket.active
            })

            const onConnect = () => {
                console.log('Socket connected in BetProvider')
                setIsSocketReady(true)
            }

            const onDisconnect = () => {
                console.log('Socket disconnected in BetProvider')
                setIsSocketReady(false)
            }

            const onCashedOut = (data) => {
                setWinningModal({
                    isOpen: true,
                    amount: data.win,
                    multiplier: data.multiplier
                });
            };
            socket.on('connect', onConnect)
            socket.on('disconnect', onDisconnect)
            socket.on('cashedOut', onCashedOut);

            return () => {
                socket.off('connect', onConnect)
                socket.off('disconnect', onDisconnect)
                socket.off('cashedOut', onCashedOut);
            }
        }
    }, [socket])

    // Fetch user's bet history
    const fetchBetHistory = useCallback(async () => {
        if (!isAuthenticated) return;
        
        setIsLoadingBets(true);
        setBetError(null);
        
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`${API_URL}/api/bets/history`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                withCredentials: true
            });
            console.log("My history",response)
            if (response.data.success) {
                setBetHistory(response.data.bets);
            }
        } catch (error) {
            console.error('Error fetching bet history:', error);
            setBetError('Failed to load bet history');
        } finally {
            setIsLoadingBets(false);
        }
    }, [isAuthenticated]);

    // Refresh bet history when user changes or when a bet is placed/cashed out
    useEffect(() => {
        console.log("FETCHING HISTORY", isAuthenticated)
        if (isAuthenticated) {
            fetchBetHistory();
        }
    }, [isAuthenticated, fetchBetHistory]);

    // Listen for bet-related events to refresh history
    useEffect(() => {
        if (!socket) return;

        const handleBetPlaced = () => fetchBetHistory();
        const handleCashout = () => fetchBetHistory();

        socket.on('betPlaced', handleBetPlaced);
        socket.on('cashedOut', handleCashout);

        return () => {
            socket.off('betPlaced', handleBetPlaced);
            socket.off('cashedOut', handleCashout);
        };
    }, [socket, fetchBetHistory]);

    const closeWinningModal = () => {
        setWinningModal(prev => ({ ...prev, isOpen: false }));
    };

    const placeBetCurrent = (panel, amount, autoCashout) => {
        if (!socket) {
            console.error('Socket is not available');
            return;
        }

        console.log('Emitting placeBetCurrent with:', { panel, amount, autoCashout });
        console.log('Socket connection status:', {
            connected: socket.connected,
            id: socket.id,
            active: socket.active
        });

        // Add a one-time listener for the response
        const handleResponse = (response) => {
            console.log('Server response:', response);
        };

        // Emit with error handling
        try {
            // Remove the data wrapper and send the object directly
            socket.emit('placeBetCurrent', { panel, amount, autoCashout }, handleResponse);

            // Add event listener for any errors
            socket.once('error', (error) => {
                console.error('Socket error aa:', error);
            });
        } catch (error) {
            console.error('Error emitting placeBetCurrent:', error);
        }
    };

    return (
        <BetContext.Provider value={{ 
            placeBetCurrent, 
            isSocketReady, 
            betHistory, 
            isLoadingBets, 
            betError,
            refreshBetHistory: fetchBetHistory
        }}>
            {children}
            <WinningModal
                isOpen={winningModal.isOpen}
                onClose={closeWinningModal}
                amount={winningModal.amount}
                multiplier={winningModal.multiplier}
            />
        </BetContext.Provider>
    )
}

export const useBetContext = () => useContext(BetContext)