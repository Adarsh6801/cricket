import { useState } from 'react';
import { SmartAI } from '../../ai/SmartAI';
import { getCommentary, speakCommentary } from '../../utils/commentary';
import { formatRelativeTime } from '../../utils/timeFormatter';
import Toast from '../Toast/Toast';
import styles from './Cricket.module.css';

function Cricket({ goToMenu }) {
  const [gamePhase, setGamePhase] = useState('setup');
  const [selectedOvers, setSelectedOvers] = useState(1);
  const [tossChoice, setTossChoice] = useState('');
  const [tossResult, setTossResult] = useState('');
  const [userWonToss, setUserWonToss] = useState(false);
  const [userBatsFirst, setUserBatsFirst] = useState(true);
  const [currentInnings, setCurrentInnings] = useState(1);
  const [ballsLeft, setBallsLeft] = useState(6);
  const [userScore, setUserScore] = useState(0);
  const [aiScore, setAiScore] = useState(0);
  const [isUserBatting, setIsUserBatting] = useState(true);
  const [ai] = useState(new SmartAI());
  const [gameOver, setGameOver] = useState(false);
  const [log, setLog] = useState([]);
  const [latestCommentary, setLatestCommentary] = useState(null);
  const [showLog, setShowLog] = useState(false);
  const [target, setTarget] = useState(null);

  const addLog = (msg) => {
    const timestamp = new Date();
    setLog((l) => [...l, { text: msg, timestamp }]);
    setLatestCommentary({ text: msg, timestamp });
  };

  const toggleLog = () => {
    setShowLog((prev) => !prev);
  };

  const handleCommentaryClick = (commentary) => {
    speakCommentary(commentary);
  };

  const startGame = () => {
    setGamePhase('toss');
    setLog([]);
    addLog('"Welcome to the cricket championship!"');
    addLog('"The crowd is ready for an exciting match!"');
  };

  const handleToss = (choice) => {
    setTossChoice(choice);
    const result = Math.random() < 0.5 ? 'heads' : 'tails';
    setTossResult(result);
    const won = choice === result;
    setUserWonToss(won);

    if (won) {
      addLog(`"The coin shows ${result}! You won the toss!"`);
      addLog('"Time to make your strategic decision..."');
      setGamePhase('choose-action');
    } else {
      addLog(`"The coin shows ${result}! AI wins the toss!"`);
      const aiChoice = Math.random() < 0.5 ? 'bat' : 'bowl';
      addLog(`"AI decides to ${aiChoice} first!"`);
      setUserBatsFirst(aiChoice === 'bowl');
      initializeGame(aiChoice === 'bowl');
    }
  };

  const handleUserTossDecision = (action) => {
    const batsFirst = action === 'bat';
    setUserBatsFirst(batsFirst);
    addLog(`"You choose to ${action} first! Good decision!"`);
    initializeGame(batsFirst);
  };

  const initializeGame = (userBatsFirst) => {
    setCurrentInnings(1);
    setBallsLeft(selectedOvers * 6);
    setIsUserBatting(userBatsFirst);
    setUserScore(0);
    setAiScore(0);
    setTarget(null);
    setGameOver(false);
    setGamePhase('playing');

    if (userBatsFirst) {
      addLog('"First innings begins! You\'re batting!"');
    } else {
      addLog('"First innings begins! Time to bowl!"');
    }
  };

  const switchInnings = () => {
    if (currentInnings === 1) {
      setCurrentInnings(2);
      setBallsLeft(selectedOvers * 6);
      setIsUserBatting(!userBatsFirst);

      const firstInningsScore = userBatsFirst ? userScore : aiScore;
      setTarget(firstInningsScore + 1);

      addLog('"Innings change! Time for the chase!"');
      addLog(`"Target: ${firstInningsScore + 1} runs!"`);
    } else {
      setGameOver(true);
      setGamePhase('over');
      addLog('"Match finished! What a game!"');
    }
  };

  const handleUserPlay = (userMove) => {
    if (gameOver || gamePhase !== 'playing') return;

    let aiMove;

    if (isUserBatting) {
      aiMove = ai.chooseBowlingNumber();
      ai.updateUserMove(userMove, "bat");

      const isOut = userMove === aiMove;
      const commentary = getCommentary(userMove, aiMove, true, isOut, userMove, { target, ballsLeft });
      addLog(commentary);

      if (isOut) {
        addLog('"You\'re out! Great bowling by AI!"');
        switchInnings();
        return;
      } else {
        setUserScore((s) => {
          const newScore = s + userMove;
          if (target && newScore >= target) {
            addLog('"TARGET REACHED! You win!"');
            setGameOver(true);
            setGamePhase('over');
          }
          return newScore;
        });
      }
    } else {
      aiMove = ai.chooseBattingNumber();
      ai.updateUserMove(userMove, "bowl");

      const isOut = aiMove === userMove;
      const commentary = getCommentary(userMove, aiMove, false, isOut, aiMove, { target, ballsLeft });
      addLog(commentary);

      if (isOut) {
        addLog('"Great bowling! AI is out!"');
        switchInnings();
        return;
      } else {
        setAiScore((s) => {
          const newScore = s + aiMove;
          if (target && newScore >= target) {
            addLog('"AI reaches target! AI wins!"');
            setGameOver(true);
            setGamePhase('over');
          }
          return newScore;
        });
      }
    }

    setBallsLeft((b) => {
      const next = b - 1;
      if (next <= 0 && !gameOver) {
        addLog('"Overs completed! Switching sides!"');
        switchInnings();
      } else if (next <= 3 && next > 0) {
        addLog('"Few balls remaining! Pressure mounting!"');
      }
      return next;
    });
  };

  const getGameResult = () => {
    if (userScore > aiScore) return "🏆 YOU WIN!";
    if (aiScore > userScore) return "🤖 AI WINS!";
    return "🤝 IT'S A TIE!";
  };

  if (gamePhase === 'setup') {
    return (
      <div className={styles.container}>
        <div className={styles.header}>
          <button onClick={goToMenu} className={styles.button}>← Back to Menu</button>
          <h1 className={styles.title}>🏏 Classic Hand Cricket Championship</h1>
          <div style={{ width: 120 }}></div>
        </div>
        <div className={styles.card}>
          <h1 className={styles.setupTitle}>⚾ Game Setup</h1>
          <div className={styles.oversSelection}>
            <h2 className={styles.oversLabel}>Select Number of Overs</h2>
            <div className={styles.oversButtons}>
              {[1, 3, 5].map((overs) => (
                <button
                  key={overs}
                  onClick={() => {
                    setSelectedOvers(overs);
                    startGame();
                  }}
                  className={`${styles.primaryButton} ${selectedOvers === overs ? styles.selected : ''}`}
                >
                  {overs} Over{overs > 1 ? 's' : ''}
                </button>
              ))}
            </div>
          </div>
        </div>
        {log.length > 0 && (
          <div className={styles.historyIcon} onClick={toggleLog}>
            📜
          </div>
        )}
        {showLog && (
          <div className={styles.logPanel}>
            <h3 className={styles.logTitle}>Commentary Log</h3>
            <div className={styles.logContent}>
              {log.length === 0 ? (
                <p className={styles.placeholder}>No commentary yet...</p>
              ) : (
                log.map((entry, idx) => (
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
        <Toast latestCommentary={latestCommentary} log={log} toggleLog={toggleLog} />
      </div>
    );
  }

  if (gamePhase === 'toss') {
    return (
      <div className={styles.container}>
        <div className={styles.header}>
          <button onClick={goToMenu} className={styles.button}>← Back to Menu</button>
          <h1 className={styles.title}>🏏 Toss Time</h1>
          <div style={{ width: 120 }}></div>
        </div>
        <div className={styles.card}>
          <h2 className={styles.sectionTitle}>Choose Heads or Tails</h2>
          <div className={styles.tossButtons}>
            <button onClick={() => handleToss('heads')} className={styles.primaryButton}>Heads</button>
            <button onClick={() => handleToss('tails')} className={styles.primaryButton}>Tails</button>
          </div>
        </div>
        {log.length > 0 && (
          <div className={styles.historyIcon} onClick={toggleLog}>
            📜
          </div>
        )}
        {showLog && (
          <div className={styles.logPanel}>
            <h3 className={styles.logTitle}>Commentary Log</h3>
            <div className={styles.logContent}>
              {log.length === 0 ? (
                <p className={styles.placeholder}>No commentary yet...</p>
              ) : (
                log.map((entry, idx) => (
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
        <Toast latestCommentary={latestCommentary} log={log} toggleLog={toggleLog} />
      </div>
    );
  }

  if (gamePhase === 'choose-action') {
    return (
      <div className={styles.container}>
        <div className={styles.header}>
          <button onClick={goToMenu} className={styles.button}>← Back to Menu</button>
          <h1 className={styles.title}>🏏 Toss Decision</h1>
          <div style={{ width: 120 }}></div>
        </div>
        <div className={styles.card}>
          <h2 className={styles.sectionTitle}>You Won the Toss! Choose to Bat or Bowl</h2>
          <div className={styles.tossButtons}>
            <button onClick={() => handleUserTossDecision('bat')} className={styles.primaryButton}>Bat First</button>
            <button onClick={() => handleUserTossDecision('bowl')} className={styles.primaryButton}>Bowl First</button>
          </div>
        </div>
        {log.length > 0 && (
          <div className={styles.historyIcon} onClick={toggleLog}>
            📜
          </div>
        )}
        {showLog && (
          <div className={styles.logPanel}>
            <h3 className={styles.logTitle}>Commentary Log</h3>
            <div className={styles.logContent}>
              {log.length === 0 ? (
                <p className={styles.placeholder}>No commentary yet...</p>
              ) : (
                log.map((entry, idx) => (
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
        <Toast latestCommentary={latestCommentary} log={log} toggleLog={toggleLog} />
      </div>
    );
  }

  if (gamePhase === 'playing') {
    return (
      <div className={styles.container}>
        <div className={styles.header}>
          <button onClick={goToMenu} className={styles.button}>← Back to Menu</button>
          <h1 className={styles.title}>🏏 Hand Cricket Match</h1>
          <div style={{ width: 120 }}></div>
        </div>
        <div className={styles.grid}>
          <div className={styles.card}>
            <h3 className={styles.sectionTitle}>📊 SCOREBOARD</h3>
            <div className={styles.scoreboard}>
              <div><strong>You:</strong> {userScore}</div>
              <div><strong>AI:</strong> {aiScore}</div>
            </div>
            <p className={styles.status}>
              Innings: {currentInnings}/2 | Balls Left: {ballsLeft} | {target ? `Target: ${target}` : ''}
            </p>
          </div>
          <div className={styles.card}>
            <h3 className={styles.sectionTitle}>🎯 GAME STATUS</h3>
            <div className={styles.status}>
              <p><strong>Current:</strong> {isUserBatting ? 'You are Batting' : 'You are Bowling'}</p>
              <p><strong>Overs:</strong> {selectedOvers} Overs</p>
            </div>
          </div>
        </div>
        <div className={styles.card}>
          <h2 className={styles.sectionTitle}>
            {isUserBatting ? 'Choose Your Batting Number' : 'Choose Your Bowling Number'}
          </h2>
          <div className={styles.numberButtons}>
            {[0, 1, 2, 3, 4, 6].map((num) => (
              <button
                key={num}
                onClick={() => handleUserPlay(num)}
                className={styles.primaryButton}
              >
                {num}
              </button>
            ))}
          </div>
        </div>
        {log.length > 0 && (
          <div className={styles.historyIcon} onClick={toggleLog}>
            📜
          </div>
        )}
        {showLog && (
          <div className={styles.logPanel}>
            <h3 className={styles.logTitle}>Commentary Log</h3>
            <div className={styles.logContent}>
              {log.length === 0 ? (
                <p className={styles.placeholder}>No commentary yet...</p>
              ) : (
                log.map((entry, idx) => (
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
        <Toast latestCommentary={latestCommentary} log={log} toggleLog={toggleLog} />
      </div>
    );
  }

  if (gamePhase === 'over') {
    return (
      <div className={styles.container}>
        <div className={styles.header}>
          <button onClick={goToMenu} className={styles.button}>← Back to Menu</button>
          <h1 className={styles.title}>🏏 Match Over</h1>
          <div style={{ width: 120 }}></div>
        </div>
        <div className={styles.card}>
          <h2 className={styles.result}>{getGameResult()}</h2>
          <p className={styles.finalScore}>Final Score: You {userScore} - {aiScore} AI</p>
          <button
            onClick={() => {
              setGamePhase('setup');
              setCurrentInnings(1);
              setBallsLeft(6);
              setUserScore(0);
              setAiScore(0);
              setIsUserBatting(true);
              setGameOver(false);
              setLog([]);
              setLatestCommentary(null);
              setShowLog(false);
              setTarget(null);
              setTossChoice('');
              setTossResult('');
              setUserWonToss(false);
              setUserBatsFirst(true);
            }}
            className={styles.primaryButton}
          >
            🔄 Play Again
          </button>
        </div>
        {log.length > 0 && (
          <div className={styles.historyIcon} onClick={toggleLog}>
            📜
          </div>
        )}
        {showLog && (
          <div className={styles.logPanel}>
            <h3 className={styles.logTitle}>Commentary Log</h3>
            <div className={styles.logContent}>
              {log.length === 0 ? (
                <p className={styles.placeholder}>No commentary yet...</p>
              ) : (
                log.map((entry, idx) => (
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
        <Toast latestCommentary={latestCommentary} log={log} toggleLog={toggleLog} />
      </div>
    );
  }

  return null;
}

export default Cricket;