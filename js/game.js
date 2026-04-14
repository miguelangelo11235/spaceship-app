// ============================================================
// SPACE DODGE — Game Core
// CONFIG constants + Game class (state machine, entities, logic)
// ============================================================

const CONFIG = {
  CANVAS_BASE_WIDTH:    360,
  CANVAS_BASE_HEIGHT:   640,

  PLAYER_SPEED:         4,
  PLAYER_VERT_SPEED:    2,
  PLAYER_WIDTH:         32,
  PLAYER_HEIGHT:        36,
  PLAYER_Y_RATIO:       0.75, 

  MAX_LIVES:            3,
  INVULNERABLE_MS:      1500,

  ENERGY_MAX:           100,
  ENERGY_DRAIN_PASSIVE: 0.008, // Significantly reduced
  ENERGY_DRAIN_ACCEL:   0.02,  // Significantly reduced
  ENERGY_DRAIN_DISTANCE_MULT: 0.0005, // Significantly reduced

  TURBO_CHARGES_MAX:    3,
  TURBO_DURATION_MS:    1500,
  TURBO_ENERGY_COST:    20,
  TURBO_SPEED_MULT:     3.0,

  SHIELD_DURATION_MS:     5000,
  MULTIPLIER_DURATION_MS: 10000,
  MULTIPLIER_VALUE:       2,

  SCORE_PER_KM:         2,
  SCORE_PER_METEOR:     0,  // Removed passive avoid points
  SCORE_PER_ITEM:       25,
  SCORE_PER_BREAK:      50, // Points for breaking objects

  ITEM_SPAWN_MIN_MS:    4000,  
  ITEM_SPAWN_MAX_MS:    6000,  
  OBSTACLE_SPAWN_START: 2000,  
  OBSTACLE_SPAWN_MIN:   500,   
  OBSTACLE_MAX_SIMUL:   10,

  BASE_SCROLL_SPEED:    2,     
  MAX_SCROLL_SPEED:     16,    // Higher Max Speed
  DIFFICULTY_RAMP:      0.8,   // Increased Ramp so it gets harder much faster

  WAVE_INTERVAL_KM:     2000,
  WAVE_DURATION_MS:     5000,

  COLLISION_MARGIN:     0.15,  
};

const STATE = {
  MENU:        'menu',
  PLAYING:     'playing',
  PAUSED:      'paused',
  GAME_OVER:   'gameover',
  GAME_OVER_ANIM:'gameoveranim',
  LEADERBOARD: 'leaderboard',
};

class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');

    this.scale = 1;
    this.isMobile = false;

    this.state = STATE.MENU;
    this.prevState = null;

    this.player = new Player(this);
    this.obstacles = [];
    this.items = [];
    this.particles = []; 

    this.background = new Background(this);
    this.audio = new AudioManager();
    this.ui = new UI(this);
    this.scoreManager = new ScoreManager();

    this.lives = CONFIG.MAX_LIVES;
    this.distance = 0;         
    this.score = 0;
    this.scoreAccumulator = 0;
    this.obstaclesBroken = 0;
    this.itemsCollected = 0;
    this.multiplier = 1;
    this.multiplierTimer = 0;

    this.scrollSpeed = CONFIG.BASE_SCROLL_SPEED;
    this.obstacleSpawnTimer = 0;
    this.obstacleSpawnInterval = CONFIG.OBSTACLE_SPAWN_START;
    this.itemSpawnTimer = 0;
    this.itemSpawnInterval = this._randomItemInterval();

    this.waveActive = false;
    this.waveTimer = 0;
    this.lastWaveKm = 0;

    this.shakeTimer = 0;
    this.shakeIntensity = 0;

    this.input = {
      left: false, right: false, up: false, down: false,
      turbo: false, pause: false,
    };

    this.gameOverData = null;
    this.gameOverAnimTimer = 0;

    this.leaderboardData = [];
    this.leaderboardLoading = false;
    this.playerRank = null;

    this.playerName = '';
    this.saveStatus = ''; 
    this.saveMessage = '';

    this.menuTime = 0;
  }

  resize() {
    this.isMobile = window.innerWidth < 769;
    if (this.isMobile) {
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
    } else {
      const maxH = window.innerHeight * 0.95;
      this.canvas.height = Math.floor(maxH);
      this.canvas.width = Math.floor(maxH * (9 / 16));
    }
    this.scale = this.canvas.width / CONFIG.CANVAS_BASE_WIDTH;
    this.player.onResize();
    this.background.onResize();
  }

  setState(newState) {
    this.prevState = this.state;
    this.state = newState;

    if (newState === STATE.PLAYING && (this.prevState === STATE.MENU || this.prevState === STATE.GAME_OVER)) {
      this._startNewGame();
    }
  }

  _startNewGame() {
    this.lives = CONFIG.MAX_LIVES;
    this.distance = 0;
    this.scoreAccumulator = 0;
    this.score = 0;
    this.obstaclesBroken = 0;
    this.itemsCollected = 0;
    this.multiplier = 1;
    this.multiplierTimer = 0;
    this.scrollSpeed = CONFIG.BASE_SCROLL_SPEED;
    this.obstacles = [];
    this.items = [];
    this.particles = [];
    this.obstacleSpawnTimer = 0;
    this.obstacleSpawnInterval = CONFIG.OBSTACLE_SPAWN_START;
    this.itemSpawnTimer = 0;
    this.itemSpawnInterval = this._randomItemInterval();
    this.waveActive = false;
    this.waveTimer = 0;
    this.lastWaveKm = 0;
    this.shakeTimer = 0;
    this.gameOverData = null;
    this.gameOverAnimTimer = 0;
    this.playerName = '';
    this.saveStatus = '';
    this.saveMessage = '';
    this.playerRank = null;
    this.player.reset();
    this.background.reset();
    this.audio.playBGM();
  }

  handleKeyDown(key) {
    switch (key) {
      case 'ArrowLeft': case 'a': case 'A': this.input.left = true; break;
      case 'ArrowRight': case 'd': case 'D': this.input.right = true; break;
      case 'ArrowUp': case 'w': case 'W': this.input.up = true; break;
      case 'ArrowDown': case 's': case 'S': this.input.down = true; break;
      case ' ':
        if (this.state === STATE.PLAYING) this.input.turbo = true;
        break;
      case 'p': case 'P':
        this.togglePause();
        break;
      case 'Enter':
        this._handleEnter();
        break;
      case 'Backspace':
        if (this.state === STATE.GAME_OVER && this.saveStatus === '') {
          this.playerName = this.playerName.slice(0, -1);
        }
        break;
    }

    if (this.state === STATE.GAME_OVER && this.saveStatus === '') {
      if (key.length === 1 && /[a-zA-Z0-9 ]/.test(key) && this.playerName.length < 15) {
        this.playerName += key.toUpperCase();
      }
    }
  }

  handleKeyUp(key) {
    switch (key) {
      case 'ArrowLeft': case 'a': case 'A': this.input.left = false; break;
      case 'ArrowRight': case 'd': case 'D': this.input.right = false; break;
      case 'ArrowUp': case 'w': case 'W': this.input.up = false; break;
      case 'ArrowDown': case 's': case 'S': this.input.down = false; break;
      case ' ': this.input.turbo = false; break;
    }
  }

  _handleEnter() {
    if (this.state === STATE.MENU) {
      this.setState(STATE.PLAYING);
    } else if (this.state === STATE.GAME_OVER && this.saveStatus === '' && this.playerName.length > 0) {
      this._saveScore();
    } else if (this.state === STATE.GAME_OVER && (this.saveStatus === 'saved' || this.saveStatus === 'error')) {
      this.setState(STATE.MENU);
    }
  }

  togglePause() {
    if (this.state === STATE.PLAYING) {
      this.setState(STATE.PAUSED);
      this.audio.pauseBGM();
    } else if (this.state === STATE.PAUSED) {
      this.setState(STATE.PLAYING);
      this.audio.resumeBGM();
    }
  }

  setTouchInput(direction, active) {
    if (this.input.hasOwnProperty(direction)) {
      this.input[direction] = active;
    }
  }

  activateTurbo() {
    if (this.state === STATE.PLAYING) {
      this.input.turbo = true;
      setTimeout(() => { this.input.turbo = false; }, 50);
    }
  }

  update(deltaTime) {
    const dt = deltaTime / 16.667; 

    if (this.state === STATE.MENU) {
      this.menuTime += deltaTime;
      this.background.update(dt, 0.5); 
      return;
    }

    if (this.state === STATE.GAME_OVER_ANIM) {
      if (this.shakeTimer > 0) {
        this.shakeTimer -= deltaTime / 1000;
      }
      this.gameOverAnimTimer += deltaTime;
      for (let i = this.particles.length - 1; i >= 0; i--) {
        this.particles[i].life -= deltaTime;
        if (this.particles[i].life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        this.particles[i].x += this.particles[i].vx * dt;
        this.particles[i].y += this.particles[i].vy * dt;
        this.particles[i].alpha = this.particles[i].life / this.particles[i].maxLife;
      }
      if (this.gameOverAnimTimer > 2500) {
        this._finalizeGameOver();
      }
      return;
    }

    if (this.state !== STATE.PLAYING) return;

    const distKm = this.distance / 100;
    const t = distKm / 1000;
    this.scrollSpeed = Math.min(
      CONFIG.BASE_SCROLL_SPEED + t * CONFIG.DIFFICULTY_RAMP * 100,
      CONFIG.MAX_SCROLL_SPEED
    );
    this.obstacleSpawnInterval = Math.max(
      CONFIG.OBSTACLE_SPAWN_START - t * 800,
      CONFIG.OBSTACLE_SPAWN_MIN
    );

    let speedMult = 1;
    if (this.input.up) speedMult = 1.5;
    if (this.input.down) speedMult = 0.4;
    if (this.player.turboActive) speedMult = CONFIG.TURBO_SPEED_MULT;

    const effectiveScroll = this.scrollSpeed * speedMult * this.scale;

    this.background.update(dt, effectiveScroll);

    this.player.update(dt, this.input, this.scale, deltaTime);

    if (this.input.turbo && !this.player.turboActive) {
      if (this.player.turboCharges > 0 && this.player.energy >= CONFIG.TURBO_ENERGY_COST) {
        this.player.activateTurbo();
        this.audio.playSFX('turbo');
        this.triggerShake(0.3, 4);
      }
      this.input.turbo = false;
    }

    let drain = CONFIG.ENERGY_DRAIN_PASSIVE;
    drain += CONFIG.ENERGY_DRAIN_DISTANCE_MULT * t; 
    if (this.input.up) drain += CONFIG.ENERGY_DRAIN_ACCEL;
    this.player.energy -= drain * dt;
    if (this.player.energy <= 0) {
      this.player.energy = 0;
      this._gameOverSequence();
      return;
    }

    if (this.player.energy < 25) {
      this.audio.triggerWarning(deltaTime);
    }

    this.distance += effectiveScroll * dt * 0.8; // Increased distance speed 

    // Calculate score
    const distPts = Math.floor(distKm * CONFIG.SCORE_PER_KM);
    this.score = this.scoreAccumulator + (distPts * this.multiplier);

    if (this.multiplierTimer > 0) {
      this.multiplierTimer -= deltaTime;
      if (this.multiplierTimer <= 0) {
        this.multiplier = 1;
        this.multiplierTimer = 0;
      }
    }

    const waveKm = Math.floor(distKm / CONFIG.WAVE_INTERVAL_KM) * CONFIG.WAVE_INTERVAL_KM;
    if (waveKm > this.lastWaveKm && distKm >= CONFIG.WAVE_INTERVAL_KM) {
      this.waveActive = true;
      this.waveTimer = CONFIG.WAVE_DURATION_MS;
      this.lastWaveKm = waveKm;
    }
    if (this.waveActive) {
      this.waveTimer -= deltaTime;
      if (this.waveTimer <= 0) {
        this.waveActive = false;
      }
    }

    this.obstacleSpawnTimer += deltaTime;
    const spawnInterval = this.waveActive
      ? this.obstacleSpawnInterval * 0.3
      : this.obstacleSpawnInterval;
    if (this.obstacleSpawnTimer >= spawnInterval && this.obstacles.length < CONFIG.OBSTACLE_MAX_SIMUL) {
      this._spawnObstacle();
      this.obstacleSpawnTimer = 0;
    }

    this.itemSpawnTimer += deltaTime;
    if (this.itemSpawnTimer >= this.itemSpawnInterval) {
      this._spawnItem();
      this.itemSpawnTimer = 0;
      this.itemSpawnInterval = this._randomItemInterval();
    }

    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obs = this.obstacles[i];
      obs.update(dt, effectiveScroll, this.canvas.width, this.canvas.height);
      if (obs.y > this.canvas.height + 50) {
        this.obstacles.splice(i, 1);
        continue;
      }
      if (this._checkCollision(this.player, obs)) {
        if (this.player.turboActive || this.player.shieldActive) {
          this._spawnExplosion(obs.x + obs.w / 2, obs.y + obs.h / 2, false);
          this.obstacles.splice(i, 1);
          this.audio.playSFX('break');
          this.obstaclesBroken++;
          this.scoreAccumulator += CONFIG.SCORE_PER_BREAK * this.multiplier;
        } else if (this.player.invulnerableTimer <= 0) {
          // Take damage
          this.lives--;
          this.player.invulnerableTimer = CONFIG.INVULNERABLE_MS;
          this.audio.playSFX('hit');
          this.triggerShake(0.5, 6);
          this._spawnExplosion(this.player.x + this.player.w/2, this.player.y + 10, true);

          if (this.lives <= 0) {
            this._spawnExplosion(this.player.x + this.player.w / 2, this.player.y + this.player.h / 2, true);
            this._gameOverSequence();
            return;
          }
        }
      }
    }

    for (let i = this.items.length - 1; i >= 0; i--) {
      const item = this.items[i];
      item.update(dt, effectiveScroll);
      if (item.y > this.canvas.height + 50) {
        this.items.splice(i, 1);
        continue;
      }
      if (this._checkCollision(this.player, item)) {
        this._collectItem(item);
        this.items.splice(i, 1);
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      this.particles[i].life -= deltaTime;
      if (this.particles[i].life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      this.particles[i].x += this.particles[i].vx * dt;
      this.particles[i].y += this.particles[i].vy * dt;
      this.particles[i].alpha = this.particles[i].life / this.particles[i].maxLife;
    }

    if (this.shakeTimer > 0) {
      this.shakeTimer -= deltaTime / 1000;
    }
  }

  render() {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    ctx.save();
    if (this.shakeTimer > 0) {
      const sx = (Math.random() - 0.5) * this.shakeIntensity * this.scale * 2;
      const sy = (Math.random() - 0.5) * this.shakeIntensity * this.scale * 2;
      ctx.translate(sx, sy);
    }

    ctx.fillStyle = '#0a0a1a';
    ctx.fillRect(0, 0, w, h);

    this.background.render(ctx, w, h);

    if (this.state === STATE.MENU) {
      this.ui.drawMenuScreen(ctx, w, h, this.menuTime);
      ctx.restore();
      return;
    }

    if (this.state === STATE.LEADERBOARD) {
      this.ui.drawLeaderboardScreen(ctx, w, h, this.leaderboardData, this.leaderboardLoading, this.playerRank);
      ctx.restore();
      return;
    }

    for (const item of this.items) {
      item.render(ctx, this.scale);
    }

    for (const obs of this.obstacles) {
      obs.render(ctx, this.scale);
    }

    for (const p of this.particles) {
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      const size = p.size * this.scale;
      ctx.fillRect(p.x - size / 2, p.y - size / 2, size, size);
    }
    ctx.globalAlpha = 1;

    // Do not draw player if dead in animation
    if (this.state === STATE.PLAYING || this.state === STATE.PAUSED) {
      this.player.render(ctx, this.scale);
    } else if (this.state === STATE.GAME_OVER_ANIM && this.gameOverAnimTimer < 500) {
      // flash ship faintly in first 500ms
      ctx.globalAlpha = 0.5;
      this.player.render(ctx, this.scale);
      ctx.globalAlpha = 1;
    }

    if (this.state === STATE.PLAYING || this.state === STATE.PAUSED || this.state === STATE.GAME_OVER_ANIM) {
      this.ui.drawHUD(ctx, w, h, this);
    }

    if (this.state === STATE.PAUSED) {
      this.ui.drawPauseScreen(ctx, w, h);
    }

    if (this.state === STATE.GAME_OVER) {
      this.ui.drawHUD(ctx, w, h, this);
      this.ui.drawGameOverScreen(ctx, w, h, this);
    }

    ctx.restore();
  }

  _checkCollision(a, b) {
    const m = CONFIG.COLLISION_MARGIN;
    return (
      a.x + a.w * m < b.x + b.w * (1 - m) &&
      a.x + a.w * (1 - m) > b.x + b.w * m &&
      a.y + a.h * m < b.y + b.h * (1 - m) &&
      a.y + a.h * (1 - m) > b.y + b.h * m
    );
  }

  _spawnObstacle() {
    const obs = spawnObstacle(this.canvas.width, this.scale);
    this.obstacles.push(obs);
  }

  _spawnItem() {
    const item = spawnItem(this.canvas.width, this.scale);
    this.items.push(item);
  }

  _randomItemInterval() {
    return CONFIG.ITEM_SPAWN_MIN_MS +
      Math.random() * (CONFIG.ITEM_SPAWN_MAX_MS - CONFIG.ITEM_SPAWN_MIN_MS);
  }

  _spawnExplosion(x, y, isBig) {
    const colors = ['#ff6600', '#ffaa00', '#ff2244', '#ffcc00', '#ffffff'];
    const count = isBig ? 40 : 15;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = isBig ? (2 + Math.random() * 5) : (1 + Math.random() * 3);
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 400 + Math.random() * (isBig ? 600 : 400),
        maxLife: 1000,
        alpha: 1,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: (2 + Math.random() * 3) * (isBig ? 1.5 : 1),
      });
    }
  }

  _collectItem(item) {
    this.itemsCollected++;
    this.scoreAccumulator += CONFIG.SCORE_PER_ITEM * this.multiplier;
    this.audio.playSFX('collect');
    switch (item.type) {
      case 'medkit':
        this.lives = Math.min(CONFIG.MAX_LIVES, this.lives + 1);
        this.audio.playSFX('shield'); // reuse or make a nice chime
        break;
      case 'battery_small':
        this.player.energy = Math.min(CONFIG.ENERGY_MAX, this.player.energy + 20);
        break;
      case 'battery_large':
        this.player.energy = Math.min(CONFIG.ENERGY_MAX, this.player.energy + 40);
        break;
      case 'turbo_powerup':
        this.player.turboCharges = Math.min(CONFIG.TURBO_CHARGES_MAX, this.player.turboCharges + 1);
        break;
      case 'shield':
        this.player.shieldActive = true;
        this.player.shieldTimer = CONFIG.SHIELD_DURATION_MS;
        this.audio.playSFX('shield');
        break;
      case 'multiplier':
        this.multiplier = CONFIG.MULTIPLIER_VALUE;
        this.multiplierTimer = CONFIG.MULTIPLIER_DURATION_MS;
        break;
    }
  }

  _gameOverSequence() {
    this.state = STATE.GAME_OVER_ANIM;
    this.audio.stopBGM();
    this.audio.playSFX('explosion');
    this.triggerShake(1.0, 10);
    this.gameOverAnimTimer = 0;
  }

  _finalizeGameOver() {
    this.state = STATE.GAME_OVER;
    this.shakeTimer = 0; // Ensure it stopped shaking
    
    const distKm = this.distance / 100;
    const distPts = Math.floor(distKm * CONFIG.SCORE_PER_KM) * this.multiplier;
    const breakPts = this.obstaclesBroken * CONFIG.SCORE_PER_BREAK * this.multiplier;
    const itemPts = this.itemsCollected * CONFIG.SCORE_PER_ITEM * this.multiplier;

    this.gameOverData = {
      distKm: Math.floor(distKm),
      distPts,
      obstaclesBroken: this.obstaclesBroken,
      breakPts,
      itemsCollected: this.itemsCollected,
      itemPts,
      multiplier: this.multiplier,
      total: this.score,
    };
  }

  async _saveScore() {
    if (this.playerName.length === 0 || this.saveStatus === 'saving') return;
    this.saveStatus = 'saving';
    this.saveMessage = 'Saving...';

    const data = {
      name: this.playerName,
      score: this.gameOverData.total,
      distance: this.gameOverData.distKm,
      breakdown: {
        distance_pts: this.gameOverData.distPts,
        break_pts: this.gameOverData.breakPts,
        items_pts: this.gameOverData.itemPts,
      },
    };

    try {
      const result = await this.scoreManager.saveScore(data);
      if (result.saved) {
        this.saveStatus = 'saved';
        this.saveMessage = result.rank
          ? `Rank #${result.rank}!`
          : 'Score saved!';
        this.playerRank = result.rank;
        this.audio.playSFX('saveSuccess');
      } else {
        this.saveStatus = 'saved';
        this.saveMessage = result.message || 'Error occurred';
      }
    } catch (e) {
      this.saveStatus = 'error';
      this.saveMessage = 'Saved locally (offline)';
    }
  }

  async loadLeaderboard() {
    this.leaderboardLoading = true;
    this.leaderboardData = [];
    try {
      this.leaderboardData = await this.scoreManager.getTopScores();
    } catch (e) {
      this.leaderboardData = this.scoreManager.getLocalScores();
    }
    this.leaderboardLoading = false;
  }

  triggerShake(duration, intensity) {
    this.shakeTimer = duration;
    this.shakeIntensity = intensity;
  }

  handleClick(x, y) {
    this.ui.handleClick(x, y, this);
  }
}
