import React from 'react'
import { useGameContext } from '../../context/GameContext'

export default function CrashCountDown() {
    const { game } = useGameContext()
    return (
        <>
            <div
                className="text-6xl md:text-8xl font-extrabold leading-none select-none"
                style={{
                    fontWeight: "900",
                    textShadow: "0 0 12px #EF4444",
                    color: "#EF4444",
                    userSelect: "none",
                }}
            >
                {game.multiplier.toFixed(2)}x
            </div>
            <div
                className="text-3xl md:text-9xl font-bold select-none"
                style={{
                    color: "#EF4444",
                    textShadow: "0 0 6px #EF4444",
                }}
            >
                CRASH
            </div>
            <div className="w-full"><img className='w-[100px] md:w-[200px] mx-auto' src="/logo.png" alt="" /></div>
        </>
    )
}
