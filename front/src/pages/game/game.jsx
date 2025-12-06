import React from 'react'
import HistoryCrashView from '../../sections/history-crash/history-crash-view'
import GameLayout from '../../layout/game-layout'
import GameScene from '../../sections/game-scene/game-scene'
import BetPanelContainer from '../../sections/bet-panels/bet-panel-container'
import HeaderView from '../../sections/header/header-view'
import Logo from '../../components/logo'
import { useGameContext } from '../../context/GameContext'
import { useAuthContext } from '../../context/AuthContext'

export default function Game() {
  const { player, game } = useGameContext()
  const { user } = useAuthContext()
  return (
    <GameLayout>
      <div className="flex flex-col h-screen relative z-50">
        <HeaderView />
        <div className="flex items-start px-4">
          <div className="contents p-2">
            <Logo className="w-20 h-auto" />
          </div>
          <div className="flex flex-col">
            <HistoryCrashView />
            <div className='text-white text-lg font-bold mb-0'>{user.username}</div>
            <div className='text-white text-base font-bold'>#{game.roundId}</div>
          </div>
        </div>
        <GameScene />
        <BetPanelContainer />
      </div>
    </GameLayout>
  )
}
