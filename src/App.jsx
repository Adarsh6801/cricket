import { useState } from 'react';
import Home from './components/Home/Home';
import Cricket from './components/Cricket/Cricket';
import Scissors from './components/Scissors/Scissors';
import './App.css';

function App() {
  const [currentGame, setCurrentGame] = useState('menu');

  const goToGame = (game) => {
    setCurrentGame(game);
  };

  const goToMenu = () => {
    setCurrentGame('menu');
  };

  return (
    <div className="app-container">
      {currentGame === 'menu' && <Home goToGame={goToGame} />}
      {currentGame === 'cricket' && <Cricket goToMenu={goToMenu} />}
      {currentGame === 'sps' && <Scissors goToMenu={goToMenu} />}
    </div>
  );
}

export default App;