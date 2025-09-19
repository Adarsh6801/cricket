import { useState } from 'react';
import { SPSModel } from '../../ai/SPSModel';
import { getSPSCommentary, speakCommentary } from '../../utils/commentary';
import { formatRelativeTime } from '../../utils/timeFormatter';
import Toast from '../Toast/Toast';
import styles from './Scissors.module.css';

function Scissors({ goToMenu }) {
  const [spsAI] = useState(new SPSModel());
  const [spsUserScore, setSpsUserScore] = useState(0);
  const [spsAIScore, setSpsAIScore] = useState(0);
  const [spsRounds, setSpsRounds] = useState(0);
  const [spsLog, setSpsLog] = useState([]);
  const [spsGameOver, setSpsGameOver] = useState(false);
  const [spsMaxRounds] = useState(5);
  const [latestCommentary, setLatestCommentary] = useState(null);
  const [showLog, setShowLog] = useState(false);

  const addSpsLog = (msg) => {
    const timestamp = new Date();
    setSpsLog((l) => [...l, { text: msg, timestamp }]);
    setLatestCommentary({ text: msg, timestamp });
  };

  const toggleLog = () => {
    setShowLog((prev) => !prev);
  };

  const handleCommentaryClick = (commentary) => {
    speakCommentary(commentary);
  };

  const playSPS = (userMove) => {
    if (spsGameOver) return;

    const aiMove = spsAI.predict();
    spsAI.update(userMove);

    let result;
    if (userMove === aiMove) {
      result = 'tie';
    } else if (
      (userMove === 0 && aiMove === 2) ||
      (userMove === 1 && aiMove === 0) ||
      (userMove === 2 && aiMove === 1)
    ) {
      result = 'win';
      setSpsUserScore(s => s + 1);
    } else {
      result = 'lose';
      setSpsAIScore(s => s + 1);
    }

    const commentary = getSPSCommentary(userMove, aiMove, result);
    addSpsLog(commentary);

    setSpsRounds(r => {
      const newRounds = r + 1;
      if (newRounds >= spsMaxRounds) {
        setSpsGameOver(true);
        if (spsUserScore + (result === 'win' ? 1 : 0) > spsAIScore + (result === 'lose' ? 1 : 0)) {
          addSpsLog('"GAME OVER! You are the Stone Paper Scissors Champion!"');
        } else if (spsUserScore + (result === 'win' ? 1 : 0) < spsAIScore + (result === 'lose' ? 1 : 0)) {
          addSpsLog('"GAME OVER! AI wins the tournament!"');
        } else {
          addSpsLog('"GAME OVER! It\'s a tie game!"');
        }
      }
      return newRounds;
    });
  };

  const resetSPS = () => {
    setSpsUserScore(0);
    setSpsAIScore(0);
    setSpsRounds(0);
    setSpsGameOver(false);
    setSpsLog([]);
    setLatestCommentary(null);
    setShowLog(false);
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <button onClick={goToMenu} className={styles.button}>← Back to Menu</button>
        <h1 className={styles.title}>✂️ Stone Paper Scissors Championship</h1>
        <div style={{ width: 120 }}></div>
      </div>
      <div className={styles.grid}>
        <div className={styles.card}>
          <h3 className={styles.sectionTitle}>📊 SCOREBOARD</h3>
          <div className={styles.scoreboard}>
            <div><strong>You:</strong> {spsUserScore}</div>
            <div><strong>AI:</strong> {spsAIScore}</div>
          </div>
          <p className={styles.status}>Round {spsRounds + 1} of {spsMaxRounds}</p>
        </div>
        <div className={styles.card}>
          <h3 className={styles.sectionTitle}>🎯 GAME SETTINGS</h3>
          <div className={styles.status}>
            <p><strong>Best of:</strong> {spsMaxRounds} rounds</p>
            <p><strong>Status:</strong> {spsGameOver ? 'Game Complete' : 'In Progress'}</p>
            {!spsGameOver && (
              <button onClick={resetSPS} className={styles.button}>Reset Game</button>
            )}
          </div>
        </div>
      </div>
      {!spsGameOver && (
        <div className={styles.card}>
          <h2 className={styles.sectionTitle}>Make Your Choice</h2>
          <div className={styles.choiceButtons}>
            <button
              onClick={() => playSPS(0)}
              className={styles.primaryButton}
            >
              <span className={styles.icon}>🪨</span>
              ROCK
            </button>
            <button
              onClick={() => playSPS(1)}
              className={styles.primaryButton}
            >
              <span className={styles.icon}>📄</span>
              PAPER
            </button>
            <button
              onClick={() => playSPS(2)}
              className={styles.primaryButton}
            >
              <span className={styles.icon}>✂️</span>
              SCISSORS
            </button>
          </div>
        </div>
      )}
      {spsGameOver && (
        <div className={styles.card}>
          <h2 className={styles.result}>
            {spsUserScore > spsAIScore ? '🏆 VICTORY!' : spsUserScore < spsAIScore ? '🤖 AI WINS!' : '🤝 TIE GAME!'}
          </h2>
          <p className={styles.finalScore}>Final Score: You {spsUserScore} - {spsAIScore} AI</p>
          <button onClick={resetSPS} className={styles.primaryButton}>🔄 Play Again</button>
        </div>
      )}
      {spsLog.length > 0 && (
        <div className={styles.historyIcon} onClick={toggleLog}>
          📜
        </div>
      )}
      {showLog && (
        <div className={styles.logPanel}>
          <h3 className={styles.logTitle}>Commentary Log</h3>
          <div className={styles.logContent}>
            {spsLog.length === 0 ? (
              <p className={styles.placeholder}>No commentary yet...</p>
            ) : (
              spsLog.map((entry, idx) => (
                <div
                  key={idx}
                  className={styles.logEntry}
                  onClick={() => handleCommentaryClick(entry.text)}
                >
                  <span>{entry.text}</span>
                  <span className={styles.logTime}>{formatRelativeTime(entry.timestamp)}</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
      <Toast latestCommentary={latestCommentary} log={spsLog} toggleLog={toggleLog} />
    </div>
  );
}

export default Scissors;