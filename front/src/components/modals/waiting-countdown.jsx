import React, { useEffect, useRef } from 'react'
import { gsap } from "gsap";
import { useGameContext } from "../../context/GameContext";

export default function WaitingCountdown() {
    const { game } = useGameContext()
    const countdownRef = useRef(null);

    useEffect(() => {
        if (countdownRef.current) {
            gsap.fromTo(
                countdownRef.current,
                { scale: 1 },
                { scale: 1.01, duration: 0.3, yoyo: true, repeat: 1, ease: "power1.inOut" }
            );
        }
    }, [game.timeLeft]);

    return (
        <div style={{ color: "#fafafaff" }}>
            <div className="text-base md:text-lg mb-1">Next Round In</div>
            <p className='text-xs md:text-sm text-white/50'>Place your bet</p>
            <div
                ref={countdownRef}
                className="text-6xl md:text-8xl font-bold leading-none select-none"
                style={{ userSelect: "none" }}
            >
                {game.timeLeft}
            </div>
            <div className="text-base md:text-lg mt-1">Round {game.roundId}</div>
        </div>
    )
}
