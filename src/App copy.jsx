import { useState } from 'react'

// === AI Logic for Cricket ===
class MoveModel {
  constructor() {
    this.history = [];
    this.transition = Array.from({ length: 7 }, () => Array(7).fill(0));
  }
  update(move) {
    if (this.history.length > 0) {
      const prev = this.history[this.history.length - 1];
      this.transition[prev][move] += 1;
    }
    this.history.push(move);
  }
  getWeightedFreq(alpha = 0.9) {
    const probs = Array(7).fill(0);
    if (!this.history.length) return probs.map(() => 1 / 7);
    let weight = 1, total = 0;
    for (let i = this.history.length - 1; i >= 0; i--) {
      probs[this.history[i]] += weight;
      total += weight;
      weight *= alpha;
    }
    return probs.map(p => p / total);
  }
  getMarkovProb() {
    if (!this.history.length) return Array(7).fill(1 / 7);
    const last = this.history[this.history.length - 1];
    const row = this.transition[last];
    const sum = row.reduce((a, b) => a + b, 0);
    return sum ? row.map(v => v / sum) : Array(7).fill(1 / 7);
  }
  predict() {
    const freq = this.getWeightedFreq();
    const markov = this.getMarkovProb();
    const wM = this.history.length >= 3 ? 0.6 : 0.45;
    const wF = 0.35, wU = 1 - wM - wF;
    return freq.map((_, i) => wM * markov[i] + wF * freq[i] + wU / 7);
  }
}

class SmartAI {
  constructor() {
    this.userBatModel = new MoveModel();
    this.userBowlModel = new MoveModel();
    this.randomness = 0.15;
  }
  chooseBowlingNumber() {
    const pred = this.userBatModel.predict();
    if (Math.random() < this.randomness) return Math.floor(Math.random() * 7);
    return pred.reduce((best, p, b) => (b * p > best.score ? { b, score: b * p } : best), { b: 0, score: -1 }).b;
  }
  chooseBattingNumber() {
    const pred = this.userBowlModel.predict();
    if (Math.random() < this.randomness) return Math.floor(Math.random() * 7);
    return pred.reduce((best, p, r) => (r * (1 - p) > best.score ? { r, score: r * (1 - p) } : best), { r: 0, score: -1 }).r;
  }
  updateUserMove(move, context) {
    if (context === "bat") this.userBatModel.update(move);
    else if (context === "bowl") this.userBowlModel.update(move);
  }
}

// Stone Paper Scissors AI
class SPSModel {
  constructor() {
    this.history = [];
    this.patterns = {};
    this.patternLength = 3;
  }
  
  update(move) {
    this.history.push(move);
    if (this.history.length > 20) {
      this.history.shift();
    }
  }
  
  predict() {
    if (this.history.length < this.patternLength) {
      return Math.floor(Math.random() * 3);
    }
    
    const recent = this.history.slice(-this.patternLength);
    const patternKey = recent.join('');
    
    const predictions = [0, 0, 0];
    for (let i = 0; i <= this.history.length - this.patternLength - 1; i++) {
      const sequence = this.history.slice(i, i + this.patternLength).join('');
      if (sequence === patternKey && i + this.patternLength < this.history.length) {
        predictions[this.history[i + this.patternLength]]++;
      }
    }
    
    const maxIndex = predictions.indexOf(Math.max(...predictions));
    if (predictions[maxIndex] > 0) {
      return (maxIndex + 1) % 3;
    }
    
    const freq = [0, 0, 0];
    this.history.forEach(move => freq[move]++);
    const mostFrequent = freq.indexOf(Math.max(...freq));
    return (mostFrequent + 1) % 3;
  }
}

// Utility function for text-to-speech
const speakCommentary = (text) => {
  const cleanText = text.replace(/^"|"$/g, '');
  if ('speechSynthesis' in window) {
    const utterance = new SpeechSynthesisUtterance(cleanText);
    const voices = window.speechSynthesis.getVoices();
    const englishVoices = voices.filter(voice => voice.lang.startsWith('en'));
    if (englishVoices.length > 0) {
      utterance.voice = englishVoices[0];
    }
    utterance.lang = 'en-US';
    utterance.volume = 1.0;
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  } else {
    console.warn('Text-to-speech is not supported in this browser.');
  }
};

// Ensure voices are loaded
window.speechSynthesis.onvoiceschanged = () => {};

// Commentary generators
const getCommentary = (userMove, aiMove, isUserBatting, isOut, runs, situation) => {
  const userBatting = [
    {
      condition: isOut,
      messages: [
        `"OH MY! Clean bowled for ${userMove}! The AI celebrates!"`,
        `"OUT! ${userMove} meets ${aiMove} and it's over!"`,
        `"BOWLED! Wrong choice with ${userMove}!"`,
        `"GOTCHA! AI gets you with ${aiMove}!"`,
        `"TIMBER! The stumps are down!"`
      ]
    },
    {
      condition: userMove === 6,
      messages: [
        `"SIX! Magnificent! ${userMove} runs!"`,
        `"MAXIMUM! What a shot!"`,
        `"OUT OF THE PARK! Huge six!"`,
        `"BOOM! Six runs scored!"`,
        `"SMASHED! That's gone all the way!"`
      ]
    },
    {
      condition: userMove === 4,
      messages: [
        `"FOUR! Cracking shot! ${userMove} runs!"`,
        `"BOUNDARY! Races to the rope!"`,
        `"FOUR RUNS! Pure class!"`,
        `"Beautiful stroke for four!"`
      ]
    },
    {
      condition: userMove === 0,
      messages: [
        `"Dot ball! Good defense!"`,
        `"No runs but staying alive!"`,
        `"Solid defensive play!"`,
        `"Patient batting for zero!"`
      ]
    },
    {
      condition: true,
      messages: [
        `"${userMove} runs! Keeps the score ticking!"`,
        `"Solid ${userMove} runs added!"`,
        `"${userMove} runs with confidence!"`,
        `"Nice work for ${userMove}!"`
      ]
    }
  ];

  const userBowling = [
    {
      condition: isOut,
      messages: [
        `"WICKET! Perfect bowling! AI is OUT!"`,
        `"BRILLIANT! ${userMove} gets ${aiMove}!"`,
        `"CLEAN BOWLED! Magic delivery!"`,
        `"GOT HIM! Spectacular bowling!"`,
        `"BOWLED! AI walks back disappointed!"`
      ]
    },
    {
      condition: aiMove === 6,
      messages: [
        `"SIX! AI smashes ${aiMove} runs!"`,
        `"MAXIMUM! AI goes big!"`,
        `"Ouch! Six runs conceded!"`,
        `"AI celebrates a huge six!"`
      ]
    },
    {
      condition: aiMove === 4,
      messages: [
        `"FOUR! AI finds the boundary!"`,
        `"${aiMove} runs! Good shot by AI!"`,
        `"Boundary! AI looking confident!"`,
        `"Four runs to the AI!"`
      ]
    },
    {
      condition: aiMove === 0,
      messages: [
        `"Dot ball! Excellent bowling!"`,
        `"No runs! Perfect delivery!"`,
        `"Pressure building! Zero runs!"`,
        `"AI can't score off that one!"`
      ]
    },
    {
      condition: true,
      messages: [
        `"${aiMove} runs to AI. Decent batting!"`,
        `"AI picks up ${aiMove} runs!"`,
        `"${aiMove} runs scored by AI!"`,
        `"Steady progress for ${aiMove}!"`
      ]
    }
  ];

  const comments = isUserBatting ? userBatting : userBowling;
  const validComments = comments.find(c => c.condition);
  const commentary = validComments.messages[Math.floor(Math.random() * validComments.messages.length)];
  
  speakCommentary(commentary);
  
  return commentary;
};

const getSPSCommentary = (userMove, aiMove, result) => {
  const moves = ['🪨 Rock', '📄 Paper', '✂️ Scissors'];
  const userMoveText = moves[userMove];
  const aiMoveText = moves[aiMove];
  
  let commentaries;
  if (result === 'win') {
    commentaries = [
      `"${userMoveText} beats ${aiMoveText}! You win this round!"`,
      `"Excellent choice! ${userMoveText} conquers ${aiMoveText}!"`,
      `"Victory! ${userMoveText} defeats ${aiMoveText}!"`,
      `"Well played! ${userMoveText} takes down ${aiMoveText}!"`
    ];
  } else if (result === 'lose') {
    commentaries = [
      `"${aiMoveText} beats ${userMoveText}! AI takes this round!"`,
      `"Tough luck! ${aiMoveText} defeats ${userMoveText}!"`,
      `"AI wins! ${aiMoveText} conquers ${userMoveText}!"`,
      `"Close one! ${aiMoveText} beats ${userMoveText}!"`
    ];
  } else {
    commentaries = [
      `"It's a tie! Both chose ${userMoveText}!"`,
      `"Draw! ${userMoveText} vs ${aiMoveText}!"`,
      `"Same choice! ${userMoveText} ties with ${aiMoveText}!"`,
      `"Even match! Both went with ${userMoveText}!"`
    ];
  }

  const commentary = commentaries[Math.floor(Math.random() * commentaries.length)];
  
  speakCommentary(commentary);
  
  return commentary;
};

function App() {
  // Main app state
  const [currentGame, setCurrentGame] = useState('menu');
  
  // Cricket states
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
  const [target, setTarget] = useState(null);
  
  // Stone Paper Scissors states
  const [spsAI] = useState(new SPSModel());
  const [spsUserScore, setSpsUserScore] = useState(0);
  const [spsAIScore, setSpsAIScore] = useState(0);
  const [spsRounds, setSpsRounds] = useState(0);
  const [spsLog, setSpsLog] = useState([]);
  const [spsGameOver, setSpsGameOver] = useState(false);
  const [spsMaxRounds, setSpsMaxRounds] = useState(5);

  const addLog = (msg) => setLog((l) => [...l, msg]);
  const addSpsLog = (msg) => setSpsLog((l) => [...l, msg]);

  // Main menu navigation
  const goToGame = (game) => {
    setCurrentGame(game);
    if (game === 'cricket') {
      setGamePhase('setup');
      setLog([]);
    } else if (game === 'sps') {
      setSpsLog([]);
      setSpsUserScore(0);
      setSpsAIScore(0);
      setSpsRounds(0);
      setSpsGameOver(false);
    }
  };

  const goToMenu = () => {
    setCurrentGame('menu');
    setGamePhase('setup');
    setCurrentInnings(1);
    setBallsLeft(6);
    setUserScore(0);
    setAiScore(0);
    setIsUserBatting(true);
    setGameOver(false);
    setLog([]);
    setTarget(null);
    setTossChoice('');
    setTossResult('');
    setUserWonToss(false);
    setUserBatsFirst(true);
  };

  // Stone Paper Scissors game logic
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
  };

  // Cricket game logic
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

  // Styling - Classic white and black theme
  const classicStyle = {
    fontFamily: '"Times New Roman", Georgia, serif',
    background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 50%, #dee2e6 100%)',
    minHeight: '100vh',
    color: '#212529'
  };

  const cardStyle = {
    backgroundColor: 'white',
    color: '#212529',
    padding: '24px',
    borderRadius: '12px',
    margin: '12px',
    border: '2px solid #495057',
    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
    transition: 'all 0.3s ease'
  };

  const buttonStyle = {
    backgroundColor: '#212529',
    color: 'white',
    border: '2px solid #212529',
    padding: '12px 24px',
    borderRadius: '8px',
    fontFamily: '"Times New Roman", Georgia, serif',
    fontWeight: 'bold',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    fontSize: '16px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  };

  const primaryButtonStyle = {
    ...buttonStyle,
    backgroundColor: '#6c757d',
    borderColor: '#6c757d'
  };

  // Main Menu
  if (currentGame === 'menu') {
    return (
      <div style={classicStyle}>
        <div style={{ padding: 40, maxWidth: 800, margin: '0 auto', textAlign: 'center' }}>
          <div style={cardStyle}>
            <h1 style={{ fontSize: '3.5em', marginBottom: 20, fontWeight: 'bold', textShadow: '2px 2px 4px rgba(0,0,0,0.1)' }}>
              ⚡ CLASSIC GAMES ARENA ⚡
            </h1>
            <p style={{ fontSize: '1.3em', marginBottom: 40, color: '#6c757d' }}>
              Choose your battle and prove your skills!
            </p>
            
            <div style={{ display: 'flex', gap: 40, justifyContent: 'center', flexWrap: 'wrap' }}>
              <div style={{ ...cardStyle, width: 300, textAlign: 'center', cursor: 'pointer' }} 
                   onClick={() => goToGame('cricket')}>
                <h2 style={{ fontSize: '2.2em', marginBottom: 15 }}>🏏</h2>
                <h3 style={{ fontSize: '1.6em', marginBottom: 15 }}>HAND CRICKET</h3>
                <p style={{ color: '#6c757d', marginBottom: 20 }}>
                  Classic hand cricket with intelligent AI opponent. 
                  Choose your overs and dominate the pitch!
                </p>
                <button style={primaryButtonStyle} onClick={() => goToGame('cricket')}>
                  Play Cricket
                </button>
              </div>

              <div style={{ ...cardStyle, width: 300, textAlign: 'center', cursor: 'pointer' }} 
                   onClick={() => goToGame('sps')}>
                <h2 style={{ fontSize: '2.2em', marginBottom: 15 }}>✂️</h2>
                <h3 style={{ fontSize: '1.6em', marginBottom: 15 }}>STONE PAPER SCISSORS</h3>
                <p style={{ color: '#6c757d', marginBottom: 20 }}>
                  The timeless classic with pattern-learning AI.
                  Best of 5 rounds wins!
                </p>
                <button style={primaryButtonStyle} onClick={() => goToGame('sps')}>
                  Play SPS
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Stone Paper Scissors Game
  if (currentGame === 'sps') {
    return (
      <div style={classicStyle}>
        <div style={{ padding: 20, maxWidth: 900, margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <button onClick={goToMenu} style={buttonStyle}>
              ← Back to Menu
            </button>
            <h1 style={{ fontSize: '2.5em', textAlign: 'center', flex: 1 }}>
              ✂️ Stone Paper Scissors Championship
            </h1>
            <div style={{ width: 120 }}></div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
            <div style={cardStyle}>
              <h3 style={{ textAlign: 'center', marginBottom: 15, fontSize: '1.4em' }}>📊 SCOREBOARD</h3>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.2em' }}>
                <div><strong>You:</strong> {spsUserScore}</div>
                <div><strong>AI:</strong> {spsAIScore}</div>
              </div>
              <p style={{ textAlign: 'center', marginTop: 10, color: '#6c757d' }}>
                Round {spsRounds + 1} of {spsMaxRounds}
              </p>
            </div>

            <div style={cardStyle}>
              <h3 style={{ textAlign: 'center', marginBottom: 15, fontSize: '1.4em' }}>🎯 GAME SETTINGS</h3>
              <div style={{ textAlign: 'center' }}>
                <p><strong>Best of:</strong> {spsMaxRounds} rounds</p>
                <p><strong>Status:</strong> {spsGameOver ? 'Game Complete' : 'In Progress'}</p>
                {!spsGameOver && (
                  <button onClick={resetSPS} style={{ ...buttonStyle, fontSize: '14px', padding: '8px 16px' }}>
                    Reset Game
                  </button>
                )}
              </div>
            </div>
          </div>

          {!spsGameOver && (
            <div style={{ ...cardStyle, textAlign: 'center', marginBottom: 20 }}>
              <h2 style={{ marginBottom: 30, fontSize: '1.8em' }}>Make Your Choice</h2>
              <div style={{ display: 'flex', gap: 30, justifyContent: 'center', flexWrap: 'wrap' }}>
                <button 
                  onClick={() => playSPS(0)} 
                  style={{
                    ...primaryButtonStyle,
                    fontSize: '1.2em',
                    padding: '20px 30px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '10px'
                  }}
                >
                  <span style={{ fontSize: '2em' }}>🪨</span>
                  ROCK
                </button>
                <button 
                  onClick={() => playSPS(1)} 
                  style={{
                    ...primaryButtonStyle,
                    fontSize: '1.2em',
                    padding: '20px 30px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '10px'
                  }}
                >
                  <span style={{ fontSize: '2em' }}>📄</span>
                  PAPER
                </button>
                <button 
                  onClick={() => playSPS(2)} 
                  style={{
                    ...primaryButtonStyle,
                    fontSize: '1.2em',
                    padding: '20px 30px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '10px'
                  }}
                >
                  <span style={{ fontSize: '2em' }}>✂️</span>
                  SCISSORS
                </button>
              </div>
            </div>
          )}

          {spsGameOver && (
            <div style={{ ...cardStyle, textAlign: 'center', marginBottom: 20 }}>
              <h2 style={{ fontSize: '2.2em', marginBottom: 20 }}>
                {spsUserScore > spsAIScore ? '🏆 VICTORY!' : spsUserScore < spsAIScore ? '🤖 AI WINS!' : '🤝 TIE GAME!'}
              </h2>
              <p style={{ fontSize: '1.3em', marginBottom: 25 }}>
                Final Score: You {spsUserScore} - {spsAIScore} AI
              </p>
              <button onClick={resetSPS} style={{ ...primaryButtonStyle, fontSize: '1.1em' }}>
                🔄 Play Again
              </button>
            </div>
          )}

          <div style={cardStyle}>
            <h3 style={{ marginBottom: 20, fontSize: '1.4em' }}>📢 Game Commentary</h3>
            <div style={{ 
              backgroundColor: '#f8f9fa', 
              color: '#212529', 
              padding: 20, 
              borderRadius: 8, 
              maxHeight: 300, 
              overflowY: 'auto',
              fontSize: '15px',
              lineHeight: '1.5',
              border: '1px solid #dee2e6'
            }}>
              {spsLog.length === 0 ? (
                <p style={{ color: '#6c757d', fontStyle: 'italic' }}>Commentary will appear here...</p>
              ) : (
                spsLog.map((entry, idx) => (
                  <div key={idx} style={{ marginBottom: '10px', borderBottom: '1px solid #e9ecef', paddingBottom: '8px' }}>
                    {entry}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Cricket Game
  if (currentGame === 'cricket') {
    if (gamePhase === 'setup') {
      return (
        <div style={classicStyle}>
          <div style={{ padding: 20, maxWidth: 800, margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <button onClick={goToMenu} style={buttonStyle}>
                ← Back to Menu
              </button>
              <h1 style={{ fontSize: '2.5em', textAlign: 'center', flex: 1 }}>
                🏏 Classic Hand Cricket Championship
              </h1>
              <div style={{ width: 120 }}></div>
            </div>
            
            <div style={cardStyle}>
              <h1 style={{ textAlign: 'center', marginBottom: 30, fontSize: '2.5em', color: '#212529' }}>
                ⚾ Game Setup
              </h1>
              
              <div style={{ marginBottom: 30 }}>
                <h2 style={{ color: '#6c757d', textAlign: 'center', fontSize: '1.6em', marginBottom: 20 }}>
                  Select Number of Overs
                </h2>
                <div style={{ display: 'flex', gap: 20, justifyContent: 'center', flexWrap: 'wrap' }}>
                  {[1, 3, 5].map((overs) => (
                    <button
                      key={overs}
                      onClick={() => {
                        setSelectedOvers(overs);
                        startGame();
                      }}
                      style={{
                        ...primaryButtonStyle,
                        backgroundColor: selectedOvers === overs ? '#343a40' : '#6c757d',
                        borderColor: selectedOvers === overs ? '#343a40' : '#6c757d',
                      }}
                    >
                      {overs} Over{overs > 1 ? 's' : ''}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (gamePhase === 'toss') {
      return (
        <div style={classicStyle}>
          <div style={{ padding: 20, maxWidth: 800, margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <button onClick={goToMenu} style={buttonStyle}>
                ← Back to Menu
              </button>
              <h1 style={{ fontSize: '2.5em', textAlign: 'center', flex: 1 }}>
                🏏 Toss Time
              </h1>
              <div style={{ width: 120 }}></div>
            </div>
            
            <div style={cardStyle}>
              <h2 style={{ textAlign: 'center', marginBottom: 30, fontSize: '1.8em' }}>
                Choose Heads or Tails
              </h2>
              <div style={{ display: 'flex', gap: 30, justifyContent: 'center' }}>
                <button
                  onClick={() => handleToss('heads')}
                  style={{ ...primaryButtonStyle, padding: '15px 40px' }}
                >
                  Heads
                </button>
                <button
                  onClick={() => handleToss('tails')}
                  style={{ ...primaryButtonStyle, padding: '15px 40px' }}
                >
                  Tails
                </button>
              </div>
            </div>

            <div style={{ ...cardStyle, marginTop: 20 }}>
              <h3 style={{ marginBottom: 20, fontSize: '1.4em' }}>📢 Commentary</h3>
              <div style={{
                backgroundColor: '#f8f9fa',
                color: '#212529',
                padding: 20,
                borderRadius: 8,
                maxHeight: 300,
                overflowY: 'auto',
                fontSize: '15px',
                lineHeight: '1.5',
                border: '1px solid #dee2e6'
              }}>
                {log.map((entry, idx) => (
                  <div key={idx} style={{ marginBottom: '10px', borderBottom: '1px solid #e9ecef', paddingBottom: '8px' }}>
                    {entry}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (gamePhase === 'choose-action') {
      return (
        <div style={classicStyle}>
          <div style={{ padding: 20, maxWidth: 800, margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <button onClick={goToMenu} style={buttonStyle}>
                ← Back to Menu
              </button>
              <h1 style={{ fontSize: '2.5em', textAlign: 'center', flex: 1 }}>
                🏏 Toss Decision
              </h1>
              <div style={{ width: 120 }}></div>
            </div>
            
            <div style={cardStyle}>
              <h2 style={{ textAlign: 'center', marginBottom: 30, fontSize: '1.8em' }}>
                You Won the Toss! Choose to Bat or Bowl
              </h2>
              <div style={{ display: 'flex', gap: 30, justifyContent: 'center' }}>
                <button
                  onClick={() => handleUserTossDecision('bat')}
                  style={{ ...primaryButtonStyle, padding: '15px 40px' }}
                >
                  Bat First
                </button>
                <button
                  onClick={() => handleUserTossDecision('bowl')}
                  style={{ ...primaryButtonStyle, padding: '15px 40px' }}
                >
                  Bowl First
                </button>
              </div>
            </div>

            <div style={{ ...cardStyle, marginTop: 20 }}>
              <h3 style={{ marginBottom: 20, fontSize: '1.4em' }}>📢 Commentary</h3>
              <div style={{
                backgroundColor: '#f8f9fa',
                color: '#212529',
                padding: 20,
                borderRadius: 8,
                maxHeight: 300,
                overflowY: 'auto',
                fontSize: '15px',
                lineHeight: '1.5',
                border: '1px solid #dee2e6'
              }}>
                {log.map((entry, idx) => (
                  <div key={idx} style={{ marginBottom: '10px', borderBottom: '1px solid #e9ecef', paddingBottom: '8px' }}>
                    {entry}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (gamePhase === 'playing') {
      return (
        <div style={classicStyle}>
          <div style={{ padding: 20, maxWidth: 900, margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <button onClick={goToMenu} style={buttonStyle}>
                ← Back to Menu
              </button>
              <h1 style={{ fontSize: '2.5em', textAlign: 'center', flex: 1 }}>
                🏏 Hand Cricket Match
              </h1>
              <div style={{ width: 120 }}></div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
              <div style={cardStyle}>
                <h3 style={{ textAlign: 'center', marginBottom: 15, fontSize: '1.4em' }}>📊 SCOREBOARD</h3>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.2em' }}>
                  <div><strong>You:</strong> {userScore}</div>
                  <div><strong>AI:</strong> {aiScore}</div>
                </div>
                <p style={{ textAlign: 'center', marginTop: 10, color: '#6c757d' }}>
                  Innings: {currentInnings}/2 | Balls Left: {ballsLeft} | {target ? `Target: ${target}` : ''}
                </p>
              </div>

              <div style={cardStyle}>
                <h3 style={{ textAlign: 'center', marginBottom: 15, fontSize: '1.4em' }}>🎯 GAME STATUS</h3>
                <div style={{ textAlign: 'center' }}>
                  <p>
                 
                    <strong>Current:</strong> {isUserBatting ? 'You are Batting' : 'You are Bowling'}
                  </p>
                  <p><strong>Overs:</strong> {selectedOvers} Overs</p>
                </div>
              </div>
            </div>

            <div style={{ ...cardStyle, textAlign: 'center', marginBottom: 20 }}>
              <h2 style={{ marginBottom: 30, fontSize: '1.8em' }}>
                {isUserBatting ? 'Choose Your Batting Number' : 'Choose Your Bowling Number'}
              </h2>
              <div style={{ display: 'flex', gap: 15, justifyContent: 'center', flexWrap: 'wrap' }}>
                {[0, 1, 2, 3, 4, 6].map((num) => (
                  <button
                    key={num}
                    onClick={() => handleUserPlay(num)}
                    style={{
                      ...primaryButtonStyle,
                      padding: '15px 25px',
                      fontSize: '1.2em',
                    }}
                  >
                    {num}
                  </button>
                ))}
              </div>
            </div>

            <div style={cardStyle}>
              <h3 style={{ marginBottom: 20, fontSize: '1.4em' }}>📢 Commentary</h3>
              <div style={{
                backgroundColor: '#f8f9fa',
                color: '#212529',
                padding: 20,
                borderRadius: 8,
                maxHeight: 300,
                overflowY: 'auto',
                fontSize: '15px',
                lineHeight: '1.5',
                border: '1px solid #dee2e6'
              }}>
                {log.map((entry, idx) => (
                  <div key={idx} style={{ marginBottom: '10px', borderBottom: '1px solid #e9ecef', paddingBottom: '8px' }}>
                    {entry}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (gamePhase === 'over') {
      return (
        <div style={classicStyle}>
          <div style={{ padding: 20, maxWidth: 800, margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <button onClick={goToMenu} style={buttonStyle}>
                ← Back to Menu
              </button>
              <h1 style={{ fontSize: '2.5em', textAlign: 'center', flex: 1 }}>
                🏏 Match Over
              </h1>
              <div style={{ width: 120 }}></div>
            </div>

            <div style={{ ...cardStyle, textAlign: 'center', marginBottom: 20 }}>
              <h2 style={{ fontSize: '2.2em', marginBottom: 20 }}>
                {getGameResult()}
              </h2>
              <p style={{ fontSize: '1.3em', marginBottom: 25 }}>
                Final Score: You {userScore} - {aiScore} AI
              </p>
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
                  setTarget(null);
                  setTossChoice('');
                  setTossResult('');
                  setUserWonToss(false);
                  setUserBatsFirst(true);
                }}
                style={{ ...primaryButtonStyle, fontSize: '1.1em' }}
              >
                🔄 Play Again
              </button>
            </div>

            <div style={cardStyle}>
              <h3 style={{ marginBottom: 20, fontSize: '1.4em' }}>📢 Commentary</h3>
              <div style={{
                backgroundColor: '#f8f9fa',
                color: '#212529',
                padding: 20,
                borderRadius: 8,
                maxHeight: 300,
                overflowY: 'auto',
                fontSize: '15px',
                lineHeight: '1.5',
                border: '1px solid #dee2e6'
              }}>
                {log.map((entry, idx) => (
                  <div key={idx} style={{ marginBottom: '10px', borderBottom: '1px solid #e9ecef', paddingBottom: '8px' }}>
                    {entry}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      );
    }
  }

  return null;
}

export default App;