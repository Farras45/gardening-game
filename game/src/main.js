// main.js — bootstrap for Sprout & Season: canvas setup, the game loop,
// mouse/keyboard wiring and the ?shot= debug hook that stages the garden
// for screenshots (default load is always a fresh playable game).
import { newGame, seedShot } from './state.js';
import { render, W, H } from './render.js';
import { handleClick, handleKey } from './input.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

const state = newGame();
const params = new URLSearchParams(window.location.search);
const shot = Number(params.get('shot') || 0);
if (shot >= 1 && shot <= 4) seedShot(state, shot);

const mouse = { x: -100, y: -100 };
let dirty = true;

canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = ((e.clientX - rect.left) / rect.width) * W;
  mouse.y = ((e.clientY - rect.top) / rect.height) * H;
  dirty = true;
});
canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const mx = ((e.clientX - rect.left) / rect.width) * W;
  const my = ((e.clientY - rect.top) / rect.height) * H;
  handleClick(state, mx, my);
  dirty = true;
});
window.addEventListener('keydown', (e) => {
  handleKey(state, e.key);
  dirty = true;
});

function frame() {
  if (dirty) {
    render(ctx, state, mouse);
    dirty = false;
  }
  requestAnimationFrame(frame);
}
render(ctx, state, mouse);
frame();

// Expose the live state for play-testing in the browser console.
window.sproutGame = state;
