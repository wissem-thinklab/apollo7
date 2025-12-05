import { createContext, useContext, useEffect, useState } from "react";
import { useSocketContext } from "./SocketContext";
import { useGameContext } from "./GameContext";
import WinningModal from "../components/modals/winning-modal";

export const BetContext = createContext(null)

export const BetProvider = ({ children }) => {
    const { socket, connected } = useSocketContext()
    const { game, player } = useGameContext()
    const [isSocketReady, setIsSocketReady] = useState(false)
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
        <BetContext.Provider value={{ placeBetCurrent, isSocketReady }}>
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