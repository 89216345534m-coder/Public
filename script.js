const THEMES = {
  animals: ['🐶', '🐱', '🐰', '🦊', '🐻', '🐼', '🦁', '🐸', '🐵', '🐷'],
  sweets: ['🍓', '🍉', '🍌', '🍎', '🍩', '🍦', '🧁', '🍪', '🍭', '🍒'],
  space: ['🚀', '🛸', '🪐', '🌍', '🌙', '⭐', '☄️', '👨‍🚀', '🛰️', '🌞'],
  dinos: ['🦖', '🦕', '🥚', '🌋', '🌴', '🦴', '🐊', '🐢', '🐉', '🦎']
};

const boardElement = document.getElementById('game-board');
const themeSelect = document.getElementById('theme-select');
const levelSelect = document.getElementById('level-select');
const movesElement = document.getElementById('moves-count');
const timerElement = document.getElementById('timer');
const restartBtn = document.getElementById('restart-btn');
const winModal = document.getElementById('win-modal');
const finalMovesElement = document.getElementById('final-moves');
const finalTimeElement = document.getElementById('final-time');
const playAgainBtn = document.getElementById('play-again-btn');

let flippedCards = [];
let matchedPairs = 0;
let totalPairs = 6;
let moves = 0;
let lockBoard = false;
let timerInterval = null;
let secondsElapsed = 0;
let gameStarted = false;

// Перемешивание массива (алгоритм Фишера — Йетса)
function shuffle(array) {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// Форматирование времени в ММ:СС
function formatTime(totalSeconds) {
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
}

function startTimer() {
  if (gameStarted) return;
  gameStarted = true;
  timerInterval = setInterval(() => {
    secondsElapsed++;
    timerElement.textContent = formatTime(secondsElapsed);
  }, 1000);
}

function stopTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
}

function resetStats() {
  stopTimer();
  flippedCards = [];
  matchedPairs = 0;
  moves = 0;
  lockBoard = false;
  secondsElapsed = 0;
  gameStarted = false;
  movesElement.textContent = '0';
  timerElement.textContent = '00:00';
}

// Создание и отрисовка новой игры
function initGame() {
  resetStats();
  winModal.classList.add('hidden');

  const selectedTheme = themeSelect.value;
  totalPairs = Number(levelSelect.value);

  // Настраиваем сетку под выбранный уровень
  boardElement.className = `game-board grid-${totalPairs}`;
  boardElement.innerHTML = '';

  // Берём случайные эмодзи из темы и дублируем их для пар
  const shuffledThemeEmojis = shuffle(THEMES[selectedTheme]).slice(0, totalPairs);
  const deck = shuffle([...shuffledThemeEmojis, ...shuffledThemeEmojis]);

  deck.forEach((emoji) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'card';
    card.dataset.emoji = emoji;
    card.setAttribute('aria-label', 'Закрытая карточка');

    card.innerHTML = `
      <div class="card-inner">
        <div class="card-face card-front"></div>
        <div class="card-face card-back">${emoji}</div>
      </div>
    `;

    card.addEventListener('click', () => handleCardClick(card));
    boardElement.appendChild(card);
  });
}

function handleCardClick(card) {
  if (lockBoard) return;
  if (card.classList.contains('flipped') || card.classList.contains('matched')) return;

  startTimer();

  card.classList.add('flipped');
  card.setAttribute('aria-label', `Открыта карточка ${card.dataset.emoji}`);
  flippedCards.push(card);

  if (flippedCards.length === 2) {
    moves++;
    movesElement.textContent = String(moves);
    checkForMatch();
  }
}

function checkForMatch() {
  const [firstCard, secondCard] = flippedCards;
  const isMatch = firstCard.dataset.emoji === secondCard.dataset.emoji;

  if (isMatch) {
    firstCard.classList.add('matched');
    secondCard.classList.add('matched');
    flippedCards = [];
    matchedPairs++;

    if (matchedPairs === totalPairs) {
      handleWin();
    }
  } else {
    lockBoard = true;
    setTimeout(() => {
      firstCard.classList.remove('flipped');
      secondCard.classList.remove('flipped');
      firstCard.setAttribute('aria-label', 'Закрытая карточка');
      secondCard.setAttribute('aria-label', 'Закрытая карточка');
      flippedCards = [];
      lockBoard = false;
    }, 850);
  }
}

function handleWin() {
  stopTimer();
  setTimeout(() => {
    finalMovesElement.textContent = String(moves);
    finalTimeElement.textContent = formatTime(secondsElapsed);
    winModal.classList.remove('hidden');
  }, 500);
}

// Слушатели событий интерфейса
themeSelect.addEventListener('change', initGame);
levelSelect.addEventListener('change', initGame);
restartBtn.addEventListener('click', initGame);
playAgainBtn.addEventListener('click', initGame);

// Первый запуск при загрузке страницы
initGame();
