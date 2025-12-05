// src/components/big-button/index.jsx
import React, { useState, useEffect } from 'react';
import Lottie from 'lottie-react';
import happyMan from '../../assets/happy-man.json';

export default function BigButton({ 
  children, 
  onClick, 
  disabled = false, 
  className = '',
  variant = 'primary' // 'primary' (green), 'warning' (yellow), or 'info' (blue)
}) {
  const [showAnimation, setShowAnimation] = useState(false);
  const [prevVariant, setPrevVariant] = useState(variant);
  const baseClasses = 'w-full h-full rounded-xl flex items-center justify-center';
  
  const variantClasses = {
    primary: 'bg-gradient-to-r from-green-400 to-green-600 hover:from-green-500 hover:to-green-700',
    warning: 'bg-gradient-to-r from-yellow-400 to-yellow-600 hover:from-yellow-500 hover:to-yellow-700',
    info: 'bg-gradient-to-r from-blue-400 to-blue-600 hover:from-blue-500 hover:to-blue-700'
  };

  // Detect variant change from primary to warning
  useEffect(() => {
    if (prevVariant === 'primary' && variant === 'warning') {
      setShowAnimation(true);
      const timer = setTimeout(() => {
        setShowAnimation(false);
      }, 1000);
      return () => clearTimeout(timer);
    }
    setPrevVariant(variant);
  }, [variant, prevVariant]);

  return (
    <button 
      disabled={disabled} 
      onClick={onClick} 
      className={`${baseClasses} ${variantClasses[variant]} ${className} transition-colors duration-200 relative overflow-hidden`}
    >
      {showAnimation ? (
        <div className="h-20 flex flex-col items-center justify-center">
          <Lottie 
            animationData={happyMan} 
            loop={false}
            style={{ width: '100%', height: '100%' }}
          />
          <p className="text-white text-center font-bold hidden lg:block">BET ACCEPTED</p>
        </div>
      ) : (
        <span className="transition-opacity duration-300">
          {children}
        </span>
      )}
    </button>
  );
}