import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState, queueDirection, step, randomFoodPosition } from '../src/game/snake.js';

const mockRng = () => 0.42;

function buildState(overrides = {}) {
  return {
    ...createInitialState({ gridSize: 6, rng: mockRng }),
    ...overrides,
  };
}

test('snake advances in active direction', () => {
  const initial = createInitialState({ gridSize: 6, rng: mockRng });
  const next = step(initial);
  assert.equal(next.snake[0].x, initial.snake[0].x + 1);
  assert.equal(next.snake[0].y, initial.snake[0].y);
});

test('snake grows and increments score when eating food', () => {
  const snake = [
    { x: 2, y: 2 },
    { x: 1, y: 2 },
    { x: 0, y: 2 },
  ];
  const state = buildState({
    snake,
    food: { x: 3, y: 2 },
    direction: { x: 1, y: 0, axis: 'x' },
  });
  const next = step(state, { rng: mockRng });
  assert.equal(next.score, state.score + 1);
  assert.equal(next.snake.length, state.snake.length + 1);
});

test('wall collision sets game over', () => {
  const snake = [
    { x: 5, y: 0 },
    { x: 4, y: 0 },
    { x: 3, y: 0 },
  ];
  const state = buildState({
    snake,
    direction: { x: 1, y: 0, axis: 'x' },
  });
  const next = step(state);
  assert.equal(next.isGameOver, true);
});

test('self collision sets game over', () => {
  const snake = [
    { x: 2, y: 2 },
    { x: 2, y: 3 },
    { x: 1, y: 3 },
    { x: 1, y: 2 },
  ];
  const state = buildState({
    snake,
    direction: { x: 0, y: 1, axis: 'y' },
  });
  const next = step(state);
  assert.equal(next.isGameOver, true);
});

test('queueDirection prevents reversing axis', () => {
  let state = buildState({
    direction: { x: 1, y: 0, axis: 'x' },
  });
  state = queueDirection(state, 'ArrowLeft');
  assert.equal(state.queuedDirection, null);
});

test('randomFoodPosition never places food on snake segments', () => {
  const snake = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 2, y: 0 },
  ];
  const food = randomFoodPosition(4, snake, () => 0);
  const overlaps = snake.some((segment) => segment.x === food.x && segment.y === food.y);
  assert.equal(overlaps, false);
});
