import React, { useEffect, useRef } from 'react'
import { gsap } from "gsap";
import { useGameContext } from "../../context/GameContext";

export default function StartingCountdown() {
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
        <div style={{ color: "#FFD700" }}>
            <div className="text-base md:text-lg mb-1">GET READY</div>
            <div className="text-base md:text-lg mt-1">Round {game.roundId}</div>
            <img className='w-[100px] md:w-[200px]' src="/logo.png" alt="" />
        </div>
    )
}
