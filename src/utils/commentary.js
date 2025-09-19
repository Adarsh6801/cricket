export const speakCommentary = (text) => {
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

window.speechSynthesis.onvoiceschanged = () => {};

export const getCommentary = (userMove, aiMove, isUserBatting, isOut, runs, situation) => {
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

export const getSPSCommentary = (userMove, aiMove, result) => {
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