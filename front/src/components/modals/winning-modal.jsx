// src/components/modals/winning-modal.jsx
import React, { useEffect, useRef } from 'react';
import { Icon } from '@iconify/react';
import { gsap } from 'gsap';

const WinningModal = ({ isOpen, onClose, amount, multiplier }) => {
  const modalRef = useRef(null);
  const modalContentRef = useRef(null);
  const confettiRefs = useRef([]);

  // Initialize GSAP animations
  useEffect(() => {
    if (isOpen && modalRef.current && modalContentRef.current) {
      // Reset initial state
      gsap.set(modalContentRef.current, {
        scale: 0.9,
        opacity: 0,
        y: -50
      });

      // Animate in
      gsap.to(modalContentRef.current, {
        scale: 1,
        opacity: 1,
        y: 0,
        duration: 0.4,
        ease: 'back.out(1.4)'
      });

      // Animate confetti
      confettiRefs.current.forEach((confetti, i) => {
        gsap.to(confetti, {
          x: Math.random() * 120 - 60,
          y: Math.random() * 40 + 20,
          scale: 1,
          opacity: 0,
          duration: 1.5,
          delay: i * 0.05,
          ease: 'power2.out'
        });
      });
    }
  }, [isOpen]);

  const handleClose = () => {
    if (modalContentRef.current) {
      gsap.to(modalContentRef.current, {
        scale: 0.9,
        opacity: 0,
        y: -30,
        duration: 0.3,
        ease: 'back.in(0.7)',
        onComplete: onClose
      });
    } else {
      onClose();
    }
  };

  // Auto-close after 4 seconds
  useEffect(() => {
    let timer;
    if (isOpen) {
      timer = setTimeout(() => {
        handleClose();
      }, 4000);
    }
    return () => clearTimeout(timer);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed top-4 left-0 right-0 z-40 flex justify-center px-4 pointer-events-none">
      <div
        ref={el => {
          modalRef.current = el;
        }}
        className="relative pointer-events-auto"
      >
        <div
          ref={el => {
            modalContentRef.current = el;
          }}
          className="bg-gradient-to-br from-green-600 to-green-700 rounded-2xl p-4 w-80 shadow-2xl border-2 border-green-400 relative overflow-hidden"
        >
          {/* Close button */}
          <button
            onClick={handleClose}
            className="absolute top-1 right-1 text-white/70 hover:text-white transition-colors"
            aria-label="Close"
          >
            <Icon icon="mdi:close" className="w-5 h-5" />
          </button>

          <div className="relative z-10 text-center">
            <div className="flex items-center justify-center gap-3">
              <div className="w-12 h-12 bg-yellow-400 rounded-full flex-shrink-0 flex items-center justify-center shadow-md border-2 border-yellow-200">
                <Icon icon="mdi:trophy" className="text-yellow-700 text-2xl" />
              </div>
              
              <div className="text-left">
                <div className="text-yellow-300 font-bold text-lg leading-tight">
                  +{amount.toFixed(2)} TND
                </div>
                <div className="text-green-100 text-xs">
                  Multiplier: {multiplier.toFixed(2)}x
                </div>
              </div>
            </div>
          </div>

          {/* Confetti effect */}
          {Array.from({ length: 15 }).map((_, i) => (
            <div
              key={i}
              ref={el => {
                if (el) confettiRefs.current[i] = el;
              }}
              className="absolute w-1.5 h-1.5 bg-yellow-400 rounded-full"
              style={{
                left: '50%',
                top: '50%',
                transform: 'translate(-50%, -50%) scale(0)'
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default WinningModal;