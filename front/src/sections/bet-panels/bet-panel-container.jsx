import React from 'react'
import BetPanel from '../../components/bet-panel'

export default function BetPanelContainer() {
  return (
    <div className='flex md:gap-3 gap-1 md:p-6 p-1  flex-col lg:flex-row items-center justify-center'>
      <BetPanel key={1} index={1}/>
      <BetPanel key={2} index={2}/>
    </div>
  )
}
