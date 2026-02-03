const INPUTS = {
  ArrowUp: { x: 0, y: -1, axis: 'y' },
  ArrowDown: { x: 0, y: 1, axis: 'y' },
  ArrowLeft: { x: -1, y: 0, axis: 'x' },
  ArrowRight: { x: 1, y: 0, axis: 'x' },
  KeyW: { x: 0, y: -1, axis: 'y' },
  KeyS: { x: 0, y: 1, axis: 'y' },
  KeyA: { x: -1, y: 0, axis: 'x' },
  KeyD: { x: 1, y: 0, axis: 'x' },
};

export const Directions = INPUTS;

function defaultRng() {
  return Math.random();
}

export function randomFoodPosition(gridSize, snake, rng = defaultRng) {
  const freeCells = [];
  const occupied = new Set(snake.map((segment) => segment.x + segment.y * gridSize));
  for (let y = 0; y < gridSize; y += 1) {
    for (let x = 0; x < gridSize; x += 1) {
      const key = x + y * gridSize;
      if (!occupied.has(key)) {
        freeCells.push({ x, y });
      }
    }
  }
  if (freeCells.length === 0) {
    return snake[0];
  }
  const index = Math.floor(rng() * freeCells.length) % freeCells.length;
  return freeCells[index];
}

export function createInitialState({ gridSize = 20, initialLength = 3, rng = defaultRng } = {}) {
  const startX = Math.floor(gridSize / 2);
  const startY = Math.floor(gridSize / 2);
  const snake = Array.from({ length: initialLength }, (_, idx) => ({
    x: startX - idx,
    y: startY,
  }));
  return {
    gridSize,
    snake,
    direction: INPUTS.ArrowRight,
    queuedDirection: null,
    food: randomFoodPosition(gridSize, snake, rng),
    score: 0,
    isGameOver: false,
    tick: 0,
  };
}

function nextHead(head, dir) {
  return { x: head.x + dir.x, y: head.y + dir.y };
}

function isOpposite(current, next) {
  return current.axis === next.axis && current.x === -next.x && current.y === -next.y;
}

function hitsWall({ x, y }, gridSize) {
  return x < 0 || y < 0 || x >= gridSize || y >= gridSize;
}

function hitsSelf(head, body) {
  return body.some((segment) => segment.x === head.x && segment.y === head.y);
}

export function queueDirection(state, inputKey) {
  const desired = INPUTS[inputKey];
  if (!desired || state.isGameOver) {
    return state;
  }
  if (isOpposite(state.direction, desired)) {
    return state;
  }
  return {
    ...state,
    queuedDirection: desired,
  };
}

export function step(state, { rng = defaultRng } = {}) {
  if (state.isGameOver) {
    return state;
  }
  const activeDirection = state.queuedDirection || state.direction;
  const currentHead = state.snake[0];
  const newHead = nextHead(currentHead, activeDirection);
  const nextSnake = [newHead, ...state.snake.slice(0, -1)];

  if (hitsWall(newHead, state.gridSize) || hitsSelf(newHead, state.snake)) {
    return {
      ...state,
      isGameOver: true,
      direction: activeDirection,
      queuedDirection: null,
    };
  }

  let grew = false;
  if (newHead.x === state.food.x && newHead.y === state.food.y) {
    nextSnake.push(state.snake[state.snake.length - 1]);
    grew = true;
  }

  const newFood = grew ? randomFoodPosition(state.gridSize, nextSnake, rng) : state.food;
  return {
    ...state,
    snake: nextSnake,
    direction: activeDirection,
    queuedDirection: null,
    food: newFood,
    score: grew ? state.score + 1 : state.score,
    tick: state.tick + 1,
    isGameOver: false,
  };
}

export function reset(state, options = {}) {
  return createInitialState({ gridSize: state.gridSize, ...options });
}
