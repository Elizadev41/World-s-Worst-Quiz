let levels = [
  {
    name: "Level 1: Normal Quiz",
    mechanic: "normal",
    questions: [
      {
        q: "What is 2 + 2?",
        a: ["4", "22", "Fish"],
        correct: 0
      },
      {
        q: "Capital of Canada?",
        a: ["Toronto", "Ottawa", "Minecraft"],
        correct: 1
      },
      {
        q: "Which one is a fruit?",
        a: ["Apple", "Concrete", "A suspicious button"],
        correct: 0
      },
      {
        q: "How many days are in a week?",
        a: ["7", "12", "Depends on the WiFi"],
        correct: 0
      }
    ]
  },
  {
    name: "Level 2: Moving Buttons",
    mechanic: "runaway",
    questions: [
      {
        q: "Click the correct answer. If you can.",
        a: ["Correct", "Wrong", "Probably wrong"],
        correct: 0
      },
      {
        q: "Which button is safe?",
        a: ["This one", "Nope", "Definitely not"],
        correct: 0
      },
      {
        q: "What does HTML stand for?",
        a: ["HyperText Markup Language", "Hot Taco Machine Logic", "Help This Monster Laughs"],
        correct: 0
      },
      {
        q: "Which number is bigger?",
        a: ["100", "2", "A very confident zero"],
        correct: 0
      }
    ]
  },
  {
    name: "Level 3: Shuffled Answers",
    mechanic: "shuffle",
    questions: [
      {
        q: "What color is the sky usually?",
        a: ["Blue", "Potato", "Wednesday"],
        correct: 0
      },
      {
        q: "Which one is a number?",
        a: ["Seven", "Chair", "Loud"],
        correct: 0
      },
      {
        q: "Which animal says meow?",
        a: ["Cat", "Toaster", "Math homework"],
        correct: 0
      },
      {
        q: "Which one is used to write JavaScript?",
        a: ["Code editor", "Microwave", "Angry sandwich"],
        correct: 0
      }
    ]
  },
  {
    name: "Level 4: Fake Errors",
    mechanic: "errors",
    questions: [
      {
        q: "Do not panic. What is 5 + 5?",
        a: ["10", "55", "The system has failed"],
        correct: 0
      },
      {
        q: "ERROR 203: Question missing. Pick anyway.",
        a: ["Fine", "Absolutely not", "Call tech support"],
        correct: 0
      },
      {
        q: "Which planet do we live on?",
        a: ["Earth", "Mars", "Loading..."],
        correct: 0
      },
      {
        q: "Critical warning: your answer may be judged.",
        a: ["Okay", "Rude", "Uninstall quiz"],
        correct: 0
      }
    ]
  }
];

let currentLevel = 0;
let currentQuestion = 0;
let score = 0;
let rage = 0;
let chaosCount = 0;
let wrongAnswers = 0;
let totalAnswered = 0;
let achievements = [];
let startTime;
let timerInterval;
let meltdownPlayed = false;
let achievementData = [
  {
    id: "firstMistake",
    name: "First Mistake",
    description: "Get one question wrong."
  },
  {
    id: "professionalGuesser",
    name: "Professional Guesser",
    description: "Answer 5 questions."
  },
  {
    id: "rageQuitter",
    name: "Rage Quitter",
    description: "Reach 50% rage."
  },
  {
    id: "touchGrass",
    name: "Touch Grass",
    description: "Reach 100% rage."
  },
  {
    id: "quizSurvivor",
    name: "Quiz Survivor",
    description: "Finish the quiz."
  },
  {
    id: "chaosMaster",
    name: "Chaos Master",
    description: "Trigger 3 chaos events."
  },
  {
    id: "speedrunner",
    name: "Speedrunner",
    description: "Finish the quiz in under 60 seconds."
  },
  {
    id: "pacifist",
    name: "Pacifist",
    description: "Finish the quiz with 0% rage."
  },
  {
    id: "chaosmagnet",
    name: "Chaos Magnet",
    description: "Trigger 6 chaos events."
  }
];

function startGame() {
  currentLevel = 0;
  currentQuestion = 0;
  score = 0;
  rage = 0;
  chaosCount = 0;
  wrongAnswers = 0;
  totalAnswered = 0;
  achievements = [];
  meltdownPlayed = false;
  startTime = Date.now();

  document.getElementById("endScreen").classList.add("hidden");
  document.getElementById("game").classList.remove("hidden");
  document.getElementById("feedback").innerText = "";
  document.getElementById("score").innerText = "Score: 0";
  document.getElementById("timer").innerText = "Time: 0s";
  document.body.classList.remove("glitch", "rage-shake", "meltdown", "screen-flip", "screen-tilt");
  hideChaosPopup();
  hideFakeLoading();
  updateRageMeter();
  renderAchievements();

  clearInterval(timerInterval);
  timerInterval = setInterval(updateTimer, 1000);

  loadQuestion();
}

function loadQuestion() {
  let level = levels[currentLevel];

  if (!level) {
    endGame();
    return;
  }

  if (currentQuestion >= level.questions.length) {
    nextLevel();
    return;
  }

  let q = level.questions[currentQuestion];

  document.getElementById("title").innerText = level.name;
  document.getElementById("question").innerText = q.q;

  let answersDiv = document.getElementById("answers");
  answersDiv.innerHTML = "";

  let answers = q.a.map((text, index) => {
    return {
      text: text,
      originalIndex: index
    };
  });

  if (level.mechanic === "shuffle") {
    answers.sort(() => Math.random() - 0.5);
  }

  answers.forEach((answer) => {
    let btn = document.createElement("button");
    btn.innerText = answer.text;
    btn.onclick = () => checkAnswer(answer.originalIndex);

    if (level.mechanic === "runaway") {
      btn.addEventListener("mouseover", () => {
        btn.style.transform = `translate(${randomMove()}px, ${randomMove()}px)`;
      });
    }

    answersDiv.appendChild(btn);
  });

  if (level.mechanic === "errors") {
    fakeError();
  }

  chaosEvent();
}

function checkAnswer(index) {
  let level = levels[currentLevel];
  let q = level.questions[currentQuestion];

  let isActuallyCorrect = Math.random() < 0.8;
  totalAnswered++;

  if (index === q.correct && isActuallyCorrect) {
    score++;
    reduceRage(5);
    playSound("correct");
    showFeedback("Correct. Suspicious, but correct.");
  } else {
    wrongAnswers++;
    addRage(15);
    playSound("wrong");
    showFeedback(getRageComment());
  }
  
  checkAchievements();
  document.getElementById("score").innerText = "Score: " + score;

  currentQuestion++;
  setTimeout(loadQuestion, 900);
}

function nextLevel() {
  currentLevel++;
  currentQuestion = 0;

  if (currentLevel >= levels.length) {
    endGame();
    return;
  }

  showFeedback("Next level. Unfortunately.");
  setTimeout(loadQuestion, 1200);
}

function addRage(amount) {
  rage += amount;

  if (rage > 100) {
    rage = 100;
  }

  updateRageMeter();
}

function reduceRage(amount) {
  rage -= amount;

  if (rage < 0) {
    rage = 0;
  }

  updateRageMeter();
}

function updateRageMeter() {
  let rageFill = document.getElementById("rageFill");
  let rageText = document.getElementById("rageText");

  rageFill.style.width = rage + "%";
  rageText.innerText = "Rage: " + rage + "%";

  document.body.classList.remove("rage-shake", "meltdown");

  if (rage >= 100) {
    rageFill.style.background = "purple";
    document.body.classList.add("meltdown");
    rageText.innerText = "Rage: 100% - MELTDOWN MODE";
    if (!meltdownPlayed) {
      playSound("meltdown");
      meltdownPlayed = true;
    }
  } else if (rage >= 75) {
    rageFill.style.background = "red";
    document.body.classList.add("rage-shake");
  } else if (rage >= 50) {
    rageFill.style.background = "orange";
  } else if (rage >= 25) {
    rageFill.style.background = "yellow";
  } else {
    rageFill.style.background = "lime";
  }
}

function getRageComment() {
  if (rage >= 100) {
    return "MELTDOWN MODE. The quiz has stopped pretending to be fair.";
  }

  if (rage >= 75) {
    return "Wrong. The screen is now emotionally unstable.";
  }

  if (rage >= 50) {
    return "Wrong. The quiz is enjoying this too much.";
  }

  if (rage >= 25) {
    return "Wrong. Bold strategy.";
  }

  return "Wrong. The quiz is disappointed.";
}

function fakeError() {
  let roll = Math.random();

  if (roll < 0.45) {
    showFeedback("SYSTEM WARNING: Player confidence not found.");
  }
}

function randomMove() {
  return Math.floor(Math.random() * 160) - 80;
}

function showFeedback(text) {
  document.getElementById("feedback").innerText = text;
}

function chaosEvent() {
  let roll = Math.random();
  let rageBonus = rage / 200;

  if (roll < 0.18 + rageBonus) {
    triggerRandomChaos();
  }

  if (roll < 0.25 || rage >= 75) {
    document.body.classList.add("glitch");
  } else {
    document.body.classList.remove("glitch");
  }
}

function triggerRandomChaos() {
  chaosCount++;
  checkAchievements();
  playSound("chaos");

  let events = [
    fakeAchievement,
    fakeWarning,
    fakeLoadingScreen,
    screenTilt,
    fakeJudgement,
    randomErrorCode
  ];

  if (rage >= 50) {
    events.push(screenFlip);
  }

  let event = events[Math.floor(Math.random() * events.length)];
  event();
}

function fakeAchievement() {
  let achievements = [
    "Achievement Unlocked: You Clicked A Button",
    "Achievement Unlocked: Still Here For Some Reason",
    "Achievement Unlocked: Professional Guesser",
    "Achievement Unlocked: Emotionally Damaged By Trivia"
  ];

  showChaosPopup(randomFrom(achievements));
}

function fakeWarning() {
  let warnings = [
    "WARNING: Your answer has been reported to the quiz authorities.",
    "SYSTEM ALERT: Confidence levels dangerously low.",
    "NOTICE: The quiz is laughing internally.",
    "WARNING: This question voids all warranties."
  ];

  showChaosPopup(randomFrom(warnings));
}

function fakeLoadingScreen() {
  let messages = [
    "Loading terrible decisions...",
    "Calculating how wrong you are...",
    "Downloading more unfairness...",
    "Optimizing disappointment..."
  ];

  let fakeLoading = document.getElementById("fakeLoading");
  fakeLoading.innerText = randomFrom(messages);
  fakeLoading.classList.remove("hidden");

  setTimeout(hideFakeLoading, 1200);
}

function screenTilt() {
  document.body.classList.add("screen-tilt");
  showChaosPopup("The quiz has lost its balance.");

  setTimeout(() => {
    document.body.classList.remove("screen-tilt");
  }, 1200);
}

function screenFlip() {
  document.body.classList.add("screen-flip");
  showChaosPopup("Controls inverted? No. Reality inverted.");

  setTimeout(() => {
    document.body.classList.remove("screen-flip");
  }, 1200);
}

function fakeJudgement() {
  showChaosPopup("The quiz is judging you.");
}

function randomErrorCode() {
  let codes = [
    "ERROR 404: Correct answer not found.",
    "ERROR 418: Player is a teapot.",
    "ERROR 500: Quiz had a thought and crashed.",
    "ERROR 0: Everything is fine. Probably."
  ];

  showChaosPopup(randomFrom(codes));
}

function showChaosPopup(text) {
  let popup = document.getElementById("chaosPopup");

  popup.innerText = text;
  popup.classList.remove("hidden");

  setTimeout(hideChaosPopup, 2200);
}

function hideChaosPopup() {
  document.getElementById("chaosPopup").classList.add("hidden");
}

function hideFakeLoading() {
  document.getElementById("fakeLoading").classList.add("hidden");
}

function randomFrom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function checkAchievements() {
  if (wrongAnswers >= 1) {
    unlockAchievement("firstMistake");
  }

  if (totalAnswered >= 5) {
    unlockAchievement("professionalGuesser");
  }

  if (rage >= 50) {
    unlockAchievement("rageQuitter");
  }

  if (rage >= 100) {
    unlockAchievement("touchGrass");
  }

  if (chaosCount >= 3) {
    unlockAchievement("chaosMaster");
  }

  if (chaosCount >= 6) {
    unlockAchievement("chaosmagnet");
  }
}

function unlockAchievement(id) {
  if (achievements.includes(id)) {
    return;
  }

  achievements.push(id);

  let achievement = achievementData.find((item) => item.id === id);

  if (achievement) {
    playSound("achievement");
    showChaosPopup("Achievement Unlocked: " + achievement.name);
  }

  renderAchievements();
}

function renderAchievements() {
  let list = document.getElementById("achievementList");

  if (!list) {
    return;
  }

  list.innerHTML = "";

  achievementData.forEach((achievement) => {
    let badge = document.createElement("span");
    badge.className = "achievement";

    if (achievements.includes(achievement.id)) {
      badge.classList.add("unlocked");
    }

    badge.innerText = achievement.name;
    badge.title = achievement.description;

    list.appendChild(badge);
  });
}

function playSound(type) {
  if (!window.AudioContext && !window.webkitAudioContext) {
    return;
  }

  let AudioContext = window.AudioContext || window.webkitAudioContext;
  let audioContext = new AudioContext();
  let oscillator = audioContext.createOscillator();
  let gain = audioContext.createGain();

  let frequency = 300;
  let duration = 0.15;

  if (type === "correct") {
    frequency = 700;
  } else if (type === "wrong") {
    frequency = 140;
    duration = 0.22;
  } else if (type === "achievement") {
    frequency = 950;
    duration = 0.25;
  } else if (type === "meltdown") {
    frequency = 80;
    duration = 0.45;
  } else if (type === "chaos") {
    frequency = 260;
  }

  oscillator.frequency.value = frequency;
  gain.gain.value = 0.06;

  oscillator.connect(gain);
  gain.connect(audioContext.destination);

  oscillator.start();
  oscillator.stop(audioContext.currentTime + duration);
}

function updateTimer() {
  let seconds = Math.floor((Date.now() - startTime) / 1000);
  document.getElementById("timer").innerText = "Time: " + seconds + "s";
}

function endGame() {
  clearInterval(timerInterval);

  let seconds = Math.floor((Date.now() - startTime) / 1000);
  let totalQuestions = getTotalQuestions();

  if (seconds < 60) {
    unlockAchievement("speedrunner");
  }

  if (rage === 0) {
    unlockAchievement("pacifist");
  }

  unlockAchievement("quizSurvivor");

  let highScore = saveHighScore(score);
  let endingRank = "World's Okayest Survivor";
  let endingMessage = "You finished. That is not nothing, and also not much.";

  if (score === totalQuestions && rage === 0) {
    endingRank = "Certified Genius";
    endingMessage = "You beat the quiz without losing your mind. Suspicious.";
  } else if (rage >= 100) {
    endingRank = "Quiz Destroyed You";
    endingMessage = "The quiz won emotionally, spiritually, and probably legally.";
  } else if (chaosCount >= 6) {
    endingRank = "Chaos Survivor";
    endingMessage = "You crawled through the nonsense and somehow remained clickable.";
  } else if (score >= Math.ceil(totalQuestions * 0.75)) {
    endingRank = "Lucky Guesser";
    endingMessage = "That score looks impressive until we remember this quiz lies.";
  } else if (seconds < 60) {
    endingRank = "Speedy Disaster";
    endingMessage = "Fast? Yes. Wise? The evidence is thin.";
  }

  document.body.classList.remove("glitch", "rage-shake", "meltdown", "screen-flip", "screen-tilt");
  hideChaosPopup();
  hideFakeLoading();

  document.getElementById("title").innerText = "World's Worst Quiz";
  document.getElementById("game").classList.add("hidden");
  document.getElementById("endScreen").classList.remove("hidden");
  document.getElementById("endRank").innerText = endingRank;
  document.getElementById("endDetails").innerText =
    endingMessage + " Score: " + score + " / " + totalQuestions +
    " | Time: " + seconds + "s" +
    " | Final Rage: " + rage + "%" +
    " | Chaos Events: " + chaosCount;
  document.getElementById("endHighScore").innerText = "Best Score: " + highScore + " / " + totalQuestions;
  playSound("achievement");
}

function getTotalQuestions() {
  let total = 0;

  levels.forEach((level) => {
    total += level.questions.length;
  });

  return total;
}

function saveHighScore(newScore) {
  let savedScore = Number(localStorage.getItem("worstQuizHighScore")) || 0;

  if (newScore > savedScore) {
    localStorage.setItem("worstQuizHighScore", String(newScore));
    return newScore;
  }

  return savedScore;
}
