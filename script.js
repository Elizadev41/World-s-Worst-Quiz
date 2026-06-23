let questions = [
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
    q: "Which is faster?",
    a: ["Light", "My WiFi", "A turtle on vacation"],
    correct: 0
  },
  {
    q: "Pick the worst answer",
    a: ["This one", "No this one", "All of them"],
    correct: 2
  }
];

let current = 0;
let score = 0;
let startTime;
let timerInterval;

function startGame() {
  score = 0;
  current = 0;
  startTime = Date.now();

  document.getElementById("feedback").innerText = "";
  document.getElementById("score").innerText = "Score: 0";
  document.getElementById("timer").innerText = "Time: 0s";
  document.body.classList.remove("glitch");

  clearInterval(timerInterval);
  timerInterval = setInterval(updateTimer, 1000);

  loadQuestion();
}

function loadQuestion() {
  if (current >= questions.length) {
    endGame();
    return;
  }

  let q = questions[current];

  document.getElementById("question").innerText = q.q;

  let answersDiv = document.getElementById("answers");
  answersDiv.innerHTML = "";

  q.a.forEach((ans, index) => {
    let btn = document.createElement("button");
    btn.innerText = ans;
    btn.onclick = () => checkAnswer(index);
    answersDiv.appendChild(btn);
  });

  chaosEvent();
}

function checkAnswer(index) {
  let q = questions[current];

  // CHAOS MECHANIC: sometimes lies to you
  let isActuallyCorrect = Math.random() < 0.7; // 70% truth

  if (index === q.correct && isActuallyCorrect) {
    score++;
    showFeedback("Correct (somehow)");
  } else {
    showFeedback("Wrong. Skill issue.");
  }

  document.getElementById("score").innerText = "Score: " + score;

  current++;
  setTimeout(loadQuestion, 800);
}

function showFeedback(text) {
  document.getElementById("feedback").innerText = text;
}

function chaosEvent() {
  let roll = Math.random();

  if (roll < 0.3) {
    document.body.classList.add("glitch");
  } else {
    document.body.classList.remove("glitch");
  }

  if (roll < 0.1) {
    showFeedback("ERROR: YOU LOST BRAIN CELLS");
  }
}

function updateTimer() {
  let seconds = Math.floor((Date.now() - startTime) / 1000);
  document.getElementById("timer").innerText = "Time: " + seconds + "s";
}

function endGame() {
  clearInterval(timerInterval);

  document.getElementById("question").innerText = "Quiz Complete (barely)";
  document.getElementById("answers").innerHTML = "";

  document.getElementById("feedback").innerText =
    "Final Score: " + score + " / " + questions.length;
}
