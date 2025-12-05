import React, { useState } from 'react'
import SlotButton from '../slot-button/slot-button'
import Button from '../button/button'
import Slider from '../slider/slider'
import BigButton from '../big-button'
import { useGameContext } from '../../context/GameContext'
import { useSocketContext } from '../../context/SocketContext'
import { useBetContext } from '../../context/BetContext'

const getIncrement = (current) => {
  if (current < 1) return 0.1
  if (current < 10) return 1;
  if (current < 100) return 10;
  return 20;
};

const getDecrement = (current) => {
  if (current <= 1) return 0.1
  if (current <= 10) return 1;
  if (current <= 100) return 10;
  return 20;
};

const bidSettings = {
  minBid: 0.1,
  maxBid: 200,
};

export default function BetPanel({ index }) {
  const { socket, connected } = useSocketContext();
  const { player, game } = useGameContext();
  const { placeBetCurrent } = useBetContext();

  const [betAmount, setBetAmount] = useState(bidSettings.minBid);
  const [autoCashout, setAutoCashout] = useState(0);

  const bet = player.bets[index];
  const pending = player.pending[index];

  const canCashout = bet && bet.active && !bet.cashedOut && game.state === 'ingame';
  const canCancelCurrent = bet && bet.active && !bet.cashedOut && game.state !== 'ingame';
  const hasPending = pending && pending.amount > 0;
  const canBetNow = game.state === 'waiting' || game.state === 'starting';

  const generateBtn = () => {
    if (game.state === "starting") {
      return {
        text: `STARTING IN ${game.timeLeft}s`,
      };
    }
    if (canCashout) {
      return {
        text: 'CASH OUT',
        variant: 'info' // Blue for cash out
      };
    } else if (canCancelCurrent || hasPending) {
      return {
        text: 'CANCEL',
        variant: 'warning' // Yellow for cancel
      };
    } else {
      return {
        text: canBetNow ? 'BET NOW' : 'PLACE BET',
        variant: 'primary' // Green for bet/place bet
      };
    }
  };

  const buttonState = generateBtn();

  const clampAmount = (value) =>
    Math.max(bidSettings.minBid, Math.min(bidSettings.maxBid, value));

  const handleChange = (e) => {
    const val = Number(e.target.value);
    setBetAmount((prev) => clampAmount(isNaN(val) ? prev : val))
  };

  const handleIncrement = () => {
    setBetAmount((prev) => {
      const inc = getIncrement(prev);
      return Number(clampAmount(prev + inc).toFixed(2));
    });
  };

  const handleDecrement = () => {
    setBetAmount((prev) => {
      const inc = getDecrement(prev);
      return Number(clampAmount(prev - inc).toFixed(2))
    });
  };

  const handleAutoCashoutChange = (value) => {
    setAutoCashout(value);
  };

  const generateFct = () => {
    if (!connected || !socket) {
      console.error('Socket is not connected');
      return;
    }
    try {
      if (canCashout) {
        console.log("Client: trying to cashout");
        socket.emit('cashout', { panel: index }, (response) => {
          console.log('Cashout response:', response);
        });
        return;
      }
      if (canCancelCurrent) {
        console.log("Client: trying to cancel current bet");
        socket.emit('cancelBet', { panel: index }, (response) => {
          console.log('Cancel bet response:', response);
        });
        return;
      }
      if (hasPending) {
        console.log("Client: trying to cancel next bet");
        socket.emit('cancelNextBet', { panel: index });
        return;
      }
      if (canBetNow) {
        console.log("Client: trying to place bet for current round");
        placeBetCurrent(index, betAmount, autoCashout);
        return;
      }
      console.log("Client: trying to place bet for next round");
      socket.emit('placeBetNext', { panel: index, amount: betAmount, autoCashout });
      return;
    } catch (error) {
      console.error('Error in generateFct:', error);
    }
  }

  const handlePlaceBet = () => {
    generateFct();
    console.log(index, ":Place bet", betAmount, "autocashout" + autoCashout);
  }
  return (
    <>
      <div className="flex gap-2 border-2 border-gray-600 items-stretch bg-black/80 rounded-xl px-2 py-2 md:px-2 md:py-3 w-full">
        <div className="flex flex-1 flex-col gap-1">
          <div className="flex flex-1 w-full justify-between">
            <div className="flex gap-1">
              <Button
                onClick={() => setBetAmount(bidSettings.minBid)}
                classNames="hidden md:block"
              >
                Min
              </Button>
              <Button onClick={handleDecrement}>–</Button>
            </div>

            <div className="flex flex-col items-center mx-1 md:mx-1">
              <span className="text-xs md:text-sm lg:text-base text-gray-200">Bet amount</span>
              <div className="flex items-center justify-center">
                <input
                  type="number"
                  value={betAmount}
                  onChange={handleChange}
                  className="bg-transparent w-min border-none text-white font-semibold text-lg text-center focus:outline-none p-0"
                  min={bidSettings.minBid}
                  max={bidSettings.maxBid}
                /><span className='text-white text-xs md:text-base'>TND</span>
              </div>
              <style>
                {`
                  input[type="number"]::-webkit-inner-spin-button,
                  input[type="number"]::-webkit-outer-spin-button {
                    -webkit-appearance: none;
                    margin: 0;
                  }
                `}
              </style>
            </div>

            <div className="flex gap-1">
              <Button onClick={handleIncrement}>+</Button>
              <Button
                onClick={() => setBetAmount(bidSettings.maxBid)}
                classNames="hidden md:block"
              >
                Max
              </Button>
            </div>
          </div>

          <Slider
            value={autoCashout || 0}
            onChange={handleAutoCashoutChange}
          />
        </div>

        <div className='w-[30%] md:w-[40%] h-auto'>
          <BigButton
            disabled={game.state === "starting"}
            onClick={handlePlaceBet}
            variant={buttonState.variant}
          >
            <span className='text-white text-base md:text-2xl font-bold tracking-wide'>
              {buttonState.text}
            </span>
          </BigButton>
        </div>
      </div>
    </>
  )
}
