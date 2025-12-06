import React, { useEffect, useRef, useState } from "react";
import { Icon } from "@iconify/react";
import gsap from "gsap";
import { useAuthContext } from "../../context/AuthContext";
import { useBetContext } from "../../context/BetContext";
import { format } from 'date-fns';

export default function FullScreenSideMenu({ visible, onClose, playingTime }) {
  const menuRef = useRef(null);
  //   const { t } = useTranslation();
  const { logout } = useAuthContext();
  const { betHistory, isLoadingBets, betError } = useBetContext();
  const [activeTab, setActiveTab] = useState("myBets");
  const TABS = [
    { id: "myBets", label: "My Bets", icon: "mdi:cards-outline" },
    { id: "rules", label: "Rules", icon: "mdi:file-document-outline" },
    { id: "exit", label: "Exit", icon: "mdi:exit-to-app" },
  ];
  // Slide in/out animation
  useEffect(() => {
    if (!menuRef.current) return;
    if (visible) {
      gsap.to(menuRef.current, { x: 0, duration: 0.4, ease: "power3.out" });
    } else {
      gsap.to(menuRef.current, { x: "100%", duration: 0.4, ease: "power3.in" });
    }
  }, [visible]);

  const formatDate = (dateString) => {
  try {
    const date = new Date(dateString);
    return format(date, 'EEE, dd/MM/yyyy HH:mm', { awareOfUnicodeTokens: true });
  } catch (error) {
    console.error('Error formatting date:', error);
    return '--/--/-- --:--';
  }
};

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  };

  const renderContent = () => {
    switch (activeTab) {
      case "myBets":
        return (
          <div className="p-4 text-white overflow-auto" style={{ maxHeight: "70vh" }}>
            <h2 className="text-2xl font-bold mb-4">My Bets</h2>
            {isLoadingBets ? (
              <div className="flex justify-center items-center h-40">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
              </div>
            ) : betError ? (
              <div className="text-red-400 text-center p-4">
                {betError}
                <button 
                  onClick={() => window.location.reload()}
                  className="mt-2 px-4 py-2 bg-blue-600 rounded hover:bg-blue-700 transition"
                >
                  Retry
                </button>
              </div>
            ) : betHistory.length === 0 ? (
              <div className="text-gray-400 text-center p-4">No bet history found</div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-800">
                    <th className="p-2">Time</th>
                    <th className="p-2">Bet Amount</th>
                    <th className="p-2">Multiplier</th>
                    <th className="p-2">Payout</th>
                  </tr>
                </thead>
                <tbody>
                  {betHistory.map((bet, idx) => {
                    const isWin = bet.status === 'won';
                    const payout = isWin ? bet.amount * bet.multiplier : -bet.amount;
                    const formattedPayout = `${payout >= 0 ? '+' : ''}${formatCurrency(payout)}`;
                    
                    return (
                      <tr
                        key={bet.id || idx}
                        className="odd:bg-gray-700 even:bg-gray-600 hover:bg-gray-500 transition"
                      >
                        <td className="p-2">{formatDate(bet.createdAt)}</td>
                        <td className="p-2">{formatCurrency(bet.amount)} TND</td>
                        <td className="p-2">{bet.multiplier.toFixed(2)}x</td>
                        <td className={`p-2 font-bold ${isWin ? 'text-green-400' : 'text-red-400'} `}>
                          {formattedPayout} TND
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        );
      case "rules":
        return (
          <div className="p-4 text-white overflow-auto" style={{ maxHeight: "70vh" }}>
            <div className="space-y-6">
              {/* About Section */}
              <div>
                <h2 className="text-2xl font-bold mb-3 text-blue-400">About Apollo 7</h2>
                <p className="mb-4">
                  Apollo 7 is an exhilarating multiplayer crash game where players bet on a multiplier that increases over time.
                  The goal is to cash out before the rocket crashes, but be careful - if you wait too long, you'll lose your bet!
                </p>
              </div>

              {/* How to Play Section */}
              <div>
                <h2 className="text-2xl font-bold mb-3 text-blue-400">How to Play</h2>
                <ol className="list-decimal pl-5 space-y-2">
                  <li>Set your bet amount using the controls</li>
                  <li>Click "Place Bet" to join the next round</li>
                  <li>Watch the multiplier increase as the rocket ascends</li>
                  <li>Click "Cash Out" to secure your winnings (bet × multiplier)</li>
                  <li>If the rocket crashes before you cash out, you lose your bet</li>
                </ol>
              </div>

              {/* Game Rules Section */}
              <div>
                <h2 className="text-2xl font-bold mb-3 text-blue-400">Game Rules</h2>
                <ul className="space-y-2">
                  <li>• Minimum bet: TND 0.1 | Maximum bet: TND 200</li>
                  <li>• Maximum multiplier: 1000x</li>
                  <li>• Game rounds start every 8 seconds</li>
                  <li>• The crash point is determined randomly for each round</li>
                  <li>• Auto-cashout available in settings</li>
                  <li>• You must be logged in to place bets</li>
                  <li>• All winnings are automatically credited to your account</li>
                </ul>
              </div>

              {/* Tips Section */}
              <div className="bg-blue-900/30 p-4 rounded-lg">
                <h3 className="text-lg font-semibold text-blue-300 mb-2">Pro Tips</h3>
                <ul className="space-y-1 text-sm">
                  <li>• Start with smaller bets to understand the game mechanics</li>
                  <li>• Use the auto-cashout feature to secure profits automatically</li>
                  <li>• Watch other players' strategies before placing big bets</li>
                  <li>• The longer you wait to cash out, the higher the risk and reward</li>
                </ul>
              </div>
            </div>
          </div>
        );
      case "exit":
        return (
          <div className="p-4 text-white">
            <h2 className="text-2xl font-bold mb-4">Exit</h2>
            <p>Are you sure you want to exit?</p>
            <button
              onClick={() => {
                // Your exit logic here
                logout();
                onClose();
              }}
              className="mt-4 px-6 py-2 bg-red-600 rounded hover:bg-red-700 transition"
            >
              {"Confirm"}
            </button>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <aside
      ref={menuRef}
      className="fixed top-0 right-0 w-full h-full bg-gray-900 z-[9999] transform translate-x-full flex flex-col"
    >
      <header className="flex items-center justify-between p-4 border-b border-gray-700">
        <h1 className="text-xl font-bold text-white">{"Menu"}</h1>
        <button
          onClick={onClose}
          aria-label="Close menu"
          className="text-white text-4xl hover:text-red-500"
        >
          &times;
        </button>
      </header>

      {/* Tabs */}
      <nav className="flex justify-around bg-gray-800 text-white">
        {TABS.map(({ id, label, icon }) => (
          <button
            key={id}
            className={`flex flex-col items-center py-3 px-4 flex-1 ${activeTab === id ? "bg-gray-700" : "hover:bg-gray-700"
              } transition`}
            onClick={() => setActiveTab(id)}
          >
            <Icon icon={icon} className="text-3xl mb-1" />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      {/* Content */}
      <main className="flex-grow overflow-y-auto">{renderContent()}</main>

      {/* Footer with volume and playing time */}
      <footer className="p-4 border-t border-gray-700 bg-gray-800 text-white flex flex-col gap-4">
        {/* <div>
          <label htmlFor="volume" className="block mb-1 font-semibold">
            {"Volume"}: {(volume * 100).toFixed(0)}%
          </label>
          <input
            id="volume"
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            className="w-full"
          />
        </div> */}
        <div className="text-center tracking-wide">
          {"Playing Time"} {playingTime}
        </div>
      </footer>
    </aside>
  );
}
