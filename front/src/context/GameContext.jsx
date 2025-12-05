import { createContext, useState, useContext, useEffect, useCallback } from "react"
import { useSocketContext } from "./SocketContext"

export const GameContext = createContext(null)

export const GameProvider = ({ children }) => {
    const { socket, isConnected } = useSocketContext()
    const [game, setGame] = useState(null);
    const [player, setPlayer] = useState(null);
    const [crashHistory, setCrashHistory] = useState([]);
    const [isCrashed, setIsCrashed] = useState()

    useEffect(() => {
        if (!socket) return; // Don't set up listeners if socket is not available

        const handleGameState = (data) => {
            setGame(data)
            setIsCrashed(false)
        }

        const handlePlayerUpdate = (data) => {
            setPlayer(data)
        }

        const handleUserList = (data) => {
            console.log("userList", data)
        }

        const handleCrashHistory = (data) => {
            setCrashHistory(data)
            console.log(data)
        }

        const handleCrashed = (data) => {
            setIsCrashed(true)
            console.log("crashed", data)
        }

        socket.on("gameState", handleGameState)
        socket.on("crashed", handleCrashed)
        socket.on("updatePlayer", handlePlayerUpdate);
        socket.on("updateUserList", handleUserList)
        socket.on("crashHistory", handleCrashHistory)

        return () => {
            socket.off("gameState", handleGameState)
            socket.off("updatePlayer", handlePlayerUpdate)
            socket.off("updateUserList", handleUserList)
            socket.off("crashHistory", handleCrashHistory)
            socket.off("crashed", handleCrashed)
        }
    }, [socket]) // Re-run effect if socket changes

    return (
        <GameContext.Provider value={{ game, player, crashHistory, isCrashed }}>
            {children}
        </GameContext.Provider>
    )
}

export const useGameContext = () => useContext(GameContext)