// ============================================================
// SPACE DODGE — Main Entry Point
// Canvas setup, game loop, input bindings (keyboard + touch)
// ============================================================

const canvas = document.getElementById('gameCanvas');
const game = new Game(canvas);

function resizeCanvas() {
  game.resize();
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

let lastTime = 0;

function gameLoop(timestamp) {
  const deltaTime = timestamp - lastTime;
  lastTime = timestamp;

  const dt = Math.min(deltaTime, 50); 

  game.update(dt);
  game.render();

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);

document.addEventListener('keydown', (e) => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
    e.preventDefault();
  }
  game.handleKeyDown(e.key);
});

document.addEventListener('keyup', (e) => {
  game.handleKeyUp(e.key);
});

canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * (canvas.width / rect.width);
  const y = (e.clientY - rect.top) * (canvas.height / rect.height);
  game.handleClick(x, y);
});

canvas.addEventListener('touchend', (e) => {
  e.preventDefault();
  const rect = canvas.getBoundingClientRect();
  for (const touch of e.changedTouches) {
    const x = (touch.clientX - rect.left) * (canvas.width / rect.width);
    const y = (touch.clientY - rect.top) * (canvas.height / rect.height);
    game.handleClick(x, y);
  }
});

function bindTouchButton(id, direction) {
  const btn = document.getElementById(id);
  if (!btn) return;

  btn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    btn.classList.add('pressed');
    game.audio.init(); 
    game.audio.ensureResumed();
    if (direction === 'turbo') {
      game.activateTurbo();
    } else if (direction === 'pause') {
      game.togglePause();
    } else {
      game.setTouchInput(direction, true);
    }
  }, { passive: false });

  btn.addEventListener('touchend', (e) => {
    e.preventDefault();
    btn.classList.remove('pressed');
    if (direction !== 'turbo' && direction !== 'pause') {
      game.setTouchInput(direction, false);
    }
  }, { passive: false });

  btn.addEventListener('touchcancel', (e) => {
    btn.classList.remove('pressed');
    if (direction !== 'turbo' && direction !== 'pause') {
      game.setTouchInput(direction, false);
    }
  });
}

bindTouchButton('btn-up', 'up');
bindTouchButton('btn-down', 'down');
bindTouchButton('btn-left', 'left');
bindTouchButton('btn-right', 'right');
bindTouchButton('btn-turbo', 'turbo');
bindTouchButton('btn-pause', 'pause');

const muteBtn = document.getElementById('btn-mute');
if (muteBtn) {
  muteBtn.addEventListener('click', () => {
    game.audio.init();
    const muted = game.audio.toggleMute();
    muteBtn.textContent = muted ? '🔇' : '🔊';
  });
  muteBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    game.audio.init();
    const muted = game.audio.toggleMute();
    muteBtn.textContent = muted ? '🔇' : '🔊';
  }, { passive: false });
}

function updateTouchVisibility() {
  const touchControls = document.getElementById('touch-controls');
  const pauseBtn = document.getElementById('btn-pause');
  const muteButton = document.getElementById('btn-mute');
  const isMobile = window.innerWidth < 769;

  if (touchControls) {
    touchControls.style.display = isMobile ? 'block' : 'none';
  }
  if (pauseBtn) {
    pauseBtn.style.display = isMobile ? 'flex' : 'none';
  }
  if (muteButton) {
    muteButton.style.display = isMobile ? 'flex' : 'none';
  }
}

window.addEventListener('resize', updateTouchVisibility);
updateTouchVisibility();

const unlockAudio = () => {
  game.audio.init();
  game.audio.ensureResumed();
  document.removeEventListener('click', unlockAudio);
  document.removeEventListener('touchstart', unlockAudio);
  document.removeEventListener('keydown', unlockAudio);
};
document.addEventListener('click', unlockAudio);
document.addEventListener('touchstart', unlockAudio);
document.addEventListener('keydown', unlockAudio);
