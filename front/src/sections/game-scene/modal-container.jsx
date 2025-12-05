import React, { useEffect, useRef, useState } from 'react'
import { useGameContext } from '../../context/GameContext'
import WaitingCountdown from '../../components/modals/waiting-countdown'
import StartingCountdown from '../../components/modals/starting-countdown'
import MultiplierCountdown from '../../components/modals/multiplier-countdown'
import CrashCountdown from '../../components/modals/crash-countdown'
import { gsap } from 'gsap'

export default function ModalContainer() {
    const { game, isCrashed } = useGameContext()
    const modalRef = useRef(null)
    const [currentModal, setCurrentModal] = useState(null)
    const [isAnimating, setIsAnimating] = useState(false)

    // Animation config
    const animateIn = (element, onComplete) => {
        gsap.fromTo(element,
            { 
                opacity: 0, 
                y: 20, 
                scale: 0.98,
                duration: 0
            },
            { 
                opacity: 1, 
                y: 0, 
                scale: 1,
                duration: 0.3,
                ease: "power3.out",
                onComplete
            }
        )
    }

    const animateOut = (element, onComplete) => {
        gsap.to(element, {
            opacity: 0,
            y: -10,
            scale: 0.98,
            duration: 0.2,
            ease: "power3.in",
            onComplete
        })
    }

    useEffect(() => {
        const newModal = isCrashed ? 'crash' : game.state
        const previousModal = currentModal

        if (newModal !== previousModal) {
            setIsAnimating(true)
            
            const animateTransition = () => {
                if (modalRef.current) {
                    // If we have a previous modal, animate it out first
                    if (previousModal) {
                        animateOut(modalRef.current, () => {
                            setCurrentModal(newModal)
                            // Force re-render before animating in
                            setTimeout(() => {
                                if (modalRef.current) {
                                    gsap.set(modalRef.current, { opacity: 0 })
                                    animateIn(modalRef.current, () => setIsAnimating(false))
                                }
                            }, 10)
                        })
                    } else {
                        // No previous modal, just animate in
                        gsap.set(modalRef.current, { opacity: 0 })
                        setCurrentModal(newModal)
                        // Small delay to ensure DOM is updated
                        setTimeout(() => {
                            if (modalRef.current) {
                                animateIn(modalRef.current, () => setIsAnimating(false))
                            }
                        }, 10)
                    }
                }
            }

            // Small delay to ensure the ref is available
            if (!previousModal) {
                setCurrentModal(newModal)
                // Wait for the next tick to ensure the DOM is updated
                setTimeout(animateTransition, 10)
            } else {
                animateTransition()
            }
        }
    }, [game.state, isCrashed])

    const renderModal = () => {
        if (!currentModal) return null
        switch (currentModal) {
            case 'crash': return <CrashCountdown />
            case 'waiting': return <WaitingCountdown />
            case 'starting': return <StartingCountdown />
            case 'ingame': return <MultiplierCountdown />
            default: return null
        }
    }

    return (
        <div
            style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                color: "white",
                userSelect: "none",
                pointerEvents: isAnimating ? "none" : "auto",
                flexDirection: "column",
                textAlign: "center",
                zIndex: 50,
                padding: "1rem",
                boxSizing: "border-box",
                background: "transparent",
                visibility: currentModal ? "visible" : "hidden"
            }}
        >
            <div ref={modalRef} style={{ opacity: 0 }}>
                {renderModal()}
            </div>
        </div>
    )
}