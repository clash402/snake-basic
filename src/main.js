import { createInitialState, queueDirection, step, reset } from './game/snake.js';

const GRID_SIZE = 20;
const CELL_SIZE = 20;
const TICK_MS = 120;

const canvas = document.getElementById('board');
canvas.width = GRID_SIZE * CELL_SIZE;
canvas.height = GRID_SIZE * CELL_SIZE;
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const highScoreEl = document.getElementById('high-score');
const statusEl = document.getElementById('status');
const startBtn = document.getElementById('start');
const restartBtn = document.getElementById('restart');
const controlButtons = document.querySelectorAll('.controls button');

let state = createInitialState({ gridSize: GRID_SIZE });
let intervalId = null;
let isRunning = false;

function setRunning(running) {
  isRunning = running;
  if (startBtn) {
    startBtn.disabled = running;
    startBtn.textContent = running ? 'Running...' : 'Start';
  }
}

function stopLoop() {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }
  setRunning(false);
}

function getHighScore() {
  const stored = localStorage.getItem('snakeHighScore');
  return stored ? Number(stored) : 0;
}

function setHighScore(value) {
  localStorage.setItem('snakeHighScore', String(value));
}

function updateScores() {
  scoreEl.textContent = state.score;
  highScoreEl.textContent = getHighScore();
}

function drawCell({ x, y }, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE - 1, CELL_SIZE - 1);
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  state.snake.forEach((segment, index) => {
    const color = index === 0 ? '#38bdf8' : '#0ea5e9';
    drawCell(segment, color);
  });
  drawCell(state.food, '#f97316');
}

function updateStatus() {
  if (state.isGameOver) {
    statusEl.textContent = 'Game over. Press restart or tap to play again.';
  } else if (!isRunning) {
    statusEl.textContent = 'Press Start or use arrow/WASD keys to begin.';
  } else {
    statusEl.textContent = '';
  }
}

function tick() {
  state = step(state);
  draw();
  updateScores();
  if (state.isGameOver) {
    stopLoop();
    const highScore = getHighScore();
    if (state.score > highScore) {
      setHighScore(state.score);
      updateScores();
    }
    updateStatus();
  }
}

function startLoop() {
  if (intervalId) {
    clearInterval(intervalId);
  }
  intervalId = setInterval(tick, TICK_MS);
  setRunning(true);
  updateStatus();
}

function handleDirection(input) {
  state = queueDirection(state, input);
  maybeStartFromInput();
}

function restartGame() {
  stopLoop();
  state = reset(state);
  updateScores();
  draw();
  updateStatus();
}

function startGame({ resetIfNeeded = true } = {}) {
  if (isRunning) {
    return;
  }
  if (resetIfNeeded && state.isGameOver) {
    state = reset(state);
    updateScores();
    draw();
  }
  startLoop();
}

function maybeStartFromInput() {
  if (!isRunning) {
    if (state.isGameOver) {
      state = reset(state);
      updateScores();
      draw();
    }
    startLoop();
  }
}

startBtn.addEventListener('click', () => startGame());
restartBtn.addEventListener('click', restartGame);

document.addEventListener('keydown', (event) => {
  const input = event.code || event.key;
  if (input.startsWith('Arrow') || input.startsWith('Key')) {
    event.preventDefault();
    handleDirection(input);
  }
});

controlButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const dir = button.dataset.dir;
    if (dir) {
      handleDirection(dir);
    }
  });
});

// Bootstrap
setRunning(false);
updateScores();
draw();
updateStatus();
