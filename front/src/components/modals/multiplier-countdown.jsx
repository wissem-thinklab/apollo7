// In MultiplierModal.jsx
import { gsap } from "gsap";
import React, { useEffect, useRef } from "react";
import { useGameContext } from "../../context/GameContext";

export default function MultiplierCountdown() {
  const { game } = useGameContext()
  
  return (
    <div className="text-5xl md:text-9xl font-bold leading-tight select-none">
      {game.multiplier.toFixed(2)}<span style={{ color: "#4ADE80" }}>x</span>
    </div>
  );
}