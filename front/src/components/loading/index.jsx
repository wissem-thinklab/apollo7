import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

import './loading.css'; // We'll create this for additional styles
import Logo from '../logo';
import RocketLottie from '../rocket/rocket-lottie';

const Loading = () => {
  const loadingRef = useRef(null);
  const rocketRef = useRef(null);
  const logoRef = useRef(null);

  useEffect(() => {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    // Initial state
    gsap.set([rocketRef.current, logoRef.current], { 
      opacity: 0,
      y: 20
    });

    // Animation sequence
    tl.to(loadingRef.current, {
      backgroundColor: 'rgba(10, 10, 20, 0.95)',
      duration: 0.5
    })
    .to(rocketRef.current, {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: 'back.out(1.2)'
    }, '-=0.3')
    .to(logoRef.current, {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: 'back.out(1.2)'
    }, '-=0.5')
    .to(rocketRef.current, {
      y: -20,
      repeat: -1,
      yoyo: true,
      duration: 2,
      ease: 'sine.inOut'
    }, '>');

    return () => {
      tl.kill();
    };
  }, []);

  return (
    <div 
      ref={loadingRef}
      className="fixed inset-0 flex flex-col items-center justify-center bg-gray-900 z-50"
    >
      <div 
        ref={rocketRef} 
        className="w-48 h-48 md:w-64 md:h-64 mb-8"
      >
        <RocketLottie />
      </div>
      <div 
        ref={logoRef}
        className="w-40 md:w-48"
      >
        <Logo />
      </div>
      <div className="mt-8 w-48 h-1 bg-gray-700 rounded-full overflow-hidden">
        <div className="h-full bg-blue-500 loading-bar"></div>
      </div>
    </div>
  );
};

export default Loading;