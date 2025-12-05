import React, { useEffect, useRef } from 'react'
import RocketLottie from '../../../components/rocket/rocket-lottie'
import { useGameContext } from '../../../context/GameContext'
import { gsap } from 'gsap'
import ExplosionLottie from '../../../components/explosion/ExplosionLottie'

export default function RocketContainer() {
    const { game, isCrashed } = useGameContext()
    const tl = useRef(null)
    const rocketRef = useRef(null)
    const containerRef = useRef(null)

    useEffect(() => {
        if (!tl.current) return

        if (game.state === 'ingame') {
            console.log("Should move")
            tl.current.play()
        }

        if (isCrashed) {
            console.log("Should stop")
            tl.current.pause() // stops at current position
        }

        if (game.state === 'waiting' || game.state === 'starting') {
            console.log("Should reset")
            // Reset to bottom left position
            gsap.set(rocketRef.current, {
                x: 0,
                y: containerRef.current.offsetHeight - rocketRef.current.offsetHeight,
                rotation: 0,
            })
            tl.current.pause(0) // reset timeline to start
        }
    }, [game.state, isCrashed])


    useEffect(() => {
        if (!rocketRef.current || !containerRef.current) return
        const container = containerRef.current
        const width = container.offsetWidth
        const height = container.offsetHeight
        const rocketWidth = rocketRef.current.offsetWidth
        const rocketHeight = rocketRef.current.offsetHeight

        // Always set start position
        gsap.set(rocketRef.current, {
            x: 0,
            y: height - rocketHeight,
        })

        // Create timeline but don't play it yet
        tl.current = gsap.timeline({ paused: true })
            .to(rocketRef.current, {
                duration: 5,
                motionPath: {
                    path: [
                        { x: width * 0.6, y: height * 0.7 },
                        { x: width - rocketWidth, y: 0 }
                    ],
                    autoRotate: true,
                    alignOrigin: [0.5, 0.5]
                },
                ease: "power1.inOut",
                onComplete: () => {
                    // Ensure rocket stays at final position when animation completes
                    const endX = width - rocketWidth;
                    const endY = 0;
                    gsap.set(rocketRef.current, { x: endX, y: endY });
                }
            })
    }, [])


    return (
        
         <div
            ref={containerRef}
            className="relative flex-1 flex w-full h-full rounded overflow-hidden"
        >
            
            <div ref={rocketRef} className="absolute">
                {isCrashed ? <ExplosionLottie /> : <RocketLottie />}
            </div>
        </div>
    )
}