import React from 'react'
import { Icon } from "@iconify/react";
import { useGameContext } from '../../context/GameContext';
import { useBoolean } from '../../hooks/use-boolean';
import FullScreenSideMenu from '../../components/full-screen-side-menu';
import { usePlayingTime } from '../../hooks/use-playing-time';
import { useSound } from '../../context/SoundContext';
import { useAuthContext } from '../../context/AuthContext';

export default function HeaderView() {
    const { user } = useAuthContext()
    const menu = useBoolean();
    const { muted, toggleMute } = useSound();
    const playingTime = usePlayingTime();
    return (
        <>
            <div className='text-white flex justify-between items-center px-4 py-2'>
                <div className='text-base'>
                    Balance: <span className='text-lg font-bold'>{user.balance.toFixed(2)} TND</span>
                </div>
                <div className="flex items-center text-3xl gap-2">
                    {/* <LanguagePopover /> */}
                    <button
                        className="cursor-pointer"
                        onClick={toggleMute}
                        aria-label={muted ? "Unmute sounds" : "Mute sounds"}
                    >
                        <Icon icon={muted ? "mdi-light:music-off" : "mdi-light:music"} />
                    </button>
                    <button
                        className="cursor-pointer"
                        onClick={menu.onToggle}
                        aria-label={menu.value ? "Close menu" : "Open menu"}
                    >
                        <Icon icon="gg:menu-right" />
                    </button>
                </div>
            </div>
            <FullScreenSideMenu visible={menu.value} onClose={() => menu.onFalse()} playingTime={playingTime} />
        </>
    )
}
