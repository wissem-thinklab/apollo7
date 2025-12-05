import React from 'react'
import { useGameContext } from '../../context/GameContext'
import HistoryPuce from '../../components/history-puce'


export default function HistoryCrashView() {
    const { crashHistory } = useGameContext()
    return (
        <div className="w-full items-center flex gap-1 overflow-hidden">
            {crashHistory.map((crashPoint, index) => (
                <HistoryPuce key={index} value={crashPoint.crashPoint} />
            ))}
        </div>
    )
}
