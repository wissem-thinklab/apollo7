import React from "react";
import StarSky from "../components/star-sky-background/StarSky";

const GameLayout = ({ children }) => {
    return (
        <main className="relative m-0 bg-black w-screen h-screen flex-1 font-barlow overflow-hidden">
            <StarSky />
            <div style={{ position: "relative", zIndex: 10 }}>
                {children}
            </div>
        </main>
    )
}

export default GameLayout