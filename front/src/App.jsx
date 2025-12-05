// src/App.jsx
import { BrowserRouter as Router } from 'react-router-dom';
import { SocketProvider } from './context/SocketContext';
import AppRoutes from './router/routing';
import { AuthProvider } from './context/AuthContext';
import { GameProvider } from './context/GameContext';
import gsap from 'gsap';
import MotionPathPlugin from "gsap/MotionPathPlugin"
import { BetProvider } from './context/BetContext';
import { SoundProvider } from './context/SoundContext';
import GameSoundManager from './utils/sound-manager';

gsap.registerPlugin(MotionPathPlugin)
function App() {

  return (
    <SocketProvider>
      <Router>
        <AuthProvider>
          <GameProvider>
            <BetProvider>
              <SoundProvider>
                <AppRoutes />
                <GameSoundManager />
              </SoundProvider>
            </BetProvider>
          </GameProvider>
        </AuthProvider>
      </Router>
    </SocketProvider>
  );
}

export default App;