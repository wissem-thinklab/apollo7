import React from 'react'
import ModalContainer from './modal-container'
import RocketContainer from './components/rocket-container'

export default function GameScene() {
  return (
    <div className='relative z-10 flex-1'>
        <ModalContainer />
        <RocketContainer />
    </div>
  )
}
