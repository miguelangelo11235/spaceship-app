// ============================================================
// SPACE DODGE — Player (Ship)
// Movement, energy, turbo, shield, pixel-art rendering
// ============================================================

class Player {
  constructor(game) {
    this.game = game;
    this.x = 0;
    this.y = 0;
    this.w = CONFIG.PLAYER_WIDTH;
    this.h = CONFIG.PLAYER_HEIGHT;

    // State
    this.energy = CONFIG.ENERGY_MAX;
    this.turboCharges = CONFIG.TURBO_CHARGES_MAX;
    this.turboActive = false;
    this.turboTimer = 0;
    this.shieldActive = false;
    this.shieldTimer = 0;

    this.tilt = 0; // -1 left, 0 center, 1 right

    this.invulnerableTimer = 0;

    // Turbo trail particles
    this.trailParticles = [];

    // Shield animation frame
    this.shieldFrame = 0;
    this.shieldAnimTimer = 0;
  }

  reset() {
    const canvas = this.game.canvas;
    this.w = CONFIG.PLAYER_WIDTH * this.game.scale;
    this.h = CONFIG.PLAYER_HEIGHT * this.game.scale;
    this.x = canvas.width / 2 - this.w / 2;
    this.y = canvas.height * CONFIG.PLAYER_Y_RATIO - this.h / 2;
    this.energy = CONFIG.ENERGY_MAX;
    this.turboCharges = CONFIG.TURBO_CHARGES_MAX;
    this.turboActive = false;
    this.turboTimer = 0;
    this.shieldActive = false;
    this.shieldTimer = 0;
    this.tilt = 0;
    this.invulnerableTimer = 0;
    this.trailParticles = [];
  }

  onResize() {
    const canvas = this.game.canvas;
    this.w = CONFIG.PLAYER_WIDTH * this.game.scale;
    this.h = CONFIG.PLAYER_HEIGHT * this.game.scale;
    // Keep position proportional
    this.x = Math.max(0, Math.min(canvas.width - this.w, this.x));
    this.y = canvas.height * CONFIG.PLAYER_Y_RATIO - this.h / 2;
  }

  update(dt, input, scale, deltaTime) {
    const canvas = this.game.canvas;
    const speed = CONFIG.PLAYER_SPEED * scale;

    if (this.invulnerableTimer > 0) {
      this.invulnerableTimer -= deltaTime;
    }

    // Horizontal movement
    if (input.left) {
      this.x -= speed * dt;
      this.tilt = -1;
    } else if (input.right) {
      this.x += speed * dt;
      this.tilt = 1;
    } else {
      this.tilt = 0;
    }

    // Clamp to screen
    this.x = Math.max(0, Math.min(canvas.width - this.w, this.x));

    // Turbo timer
    if (this.turboActive) {
      this.turboTimer -= dt * 16.667;
      if (this.turboTimer <= 0) {
        this.turboActive = false;
        this.turboTimer = 0;
      }
      // Spawn trail particles
      this._spawnTrailParticle(scale);
    }

    // Shield timer
    if (this.shieldActive) {
      this.shieldTimer -= dt * 16.667;
      this.shieldAnimTimer += dt * 16.667;
      if (this.shieldAnimTimer > 150) {
        this.shieldFrame = (this.shieldFrame + 1) % 4;
        this.shieldAnimTimer = 0;
      }
      if (this.shieldTimer <= 0) {
        this.shieldActive = false;
        this.shieldTimer = 0;
      }
    }

    // Update trail particles
    for (let i = this.trailParticles.length - 1; i >= 0; i--) {
      const p = this.trailParticles[i];
      p.life -= dt * 16.667;
      p.y += p.vy * dt;
      p.x += p.vx * dt;
      p.alpha = Math.max(0, p.life / p.maxLife);
      if (p.life <= 0) {
        this.trailParticles.splice(i, 1);
      }
    }
  }

  activateTurbo() {
    if (this.turboCharges > 0 && this.energy >= CONFIG.TURBO_ENERGY_COST) {
      this.turboCharges--;
      this.energy -= CONFIG.TURBO_ENERGY_COST;
      this.turboActive = true;
      this.turboTimer = CONFIG.TURBO_DURATION_MS;
    }
  }

  _spawnTrailParticle(scale) {
    const cx = this.x + this.w / 2;
    const bottom = this.y + this.h;
    const colors = ['#ff6600', '#ffaa00', '#ff2244', '#ffcc00'];
    for (let i = 0; i < 3; i++) {
      this.trailParticles.push({
        x: cx + (Math.random() - 0.5) * this.w * 0.4,
        y: bottom + Math.random() * 4 * scale,
        vx: (Math.random() - 0.5) * 1.5,
        vy: 2 + Math.random() * 3,
        life: 200 + Math.random() * 200,
        maxLife: 400,
        alpha: 1,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: (2 + Math.random() * 3) * scale,
      });
    }
  }

  // ---------- Rendering ----------
  render(ctx, scale) {
    // Draw trail particles first (behind ship)
    for (const p of this.trailParticles) {
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;

    // Blink if invulnerable
    if (this.invulnerableTimer > 0) {
      if (Math.floor(this.invulnerableTimer / 100) % 2 === 0) {
        return; // Skip rendering ship body to create blink effect
      }
    }

    // Draw ship
    this._drawShip(ctx, this.x, this.y, this.w, this.h, this.tilt, this.turboActive);

    // Draw engine glow (always)
    this._drawEngineGlow(ctx, scale);

    // Draw shield
    if (this.shieldActive) {
      this._drawShield(ctx, scale);
    }
  }

  _drawShip(ctx, x, y, w, h, tilt, turbo) {
    const px = w / 16; // pixel size
    const py = h / 18;

    // Ship body color
    const bodyColor = turbo ? '#66ffee' : '#00ffcc';
    const darkColor = turbo ? '#33ccaa' : '#008866';
    const wingColor = turbo ? '#44ddbb' : '#006655';
    const cockpitColor = '#aaffee';
    const detailColor = '#225555';

    ctx.save();

    // Apply tilt
    if (tilt !== 0) {
      ctx.translate(x + w / 2, y + h / 2);
      ctx.rotate(tilt * 0.15);
      ctx.translate(-(x + w / 2), -(y + h / 2));
    }

    // --- Nose (top) ---
    ctx.fillStyle = bodyColor;
    ctx.fillRect(x + 7 * px, y + 0 * py, 2 * px, 1 * py);
    ctx.fillRect(x + 6 * px, y + 1 * py, 4 * px, 1 * py);
    ctx.fillRect(x + 5 * px, y + 2 * py, 6 * px, 1 * py);
    ctx.fillRect(x + 5 * px, y + 3 * py, 6 * px, 1 * py);

    // --- Cockpit ---
    ctx.fillStyle = cockpitColor;
    ctx.fillRect(x + 6 * px, y + 3 * py, 4 * px, 2 * py);
    ctx.fillStyle = '#ccffff';
    ctx.fillRect(x + 7 * px, y + 3 * py, 2 * px, 1 * py);

    // --- Main body ---
    ctx.fillStyle = bodyColor;
    ctx.fillRect(x + 4 * px, y + 4 * py, 8 * px, 2 * py);
    ctx.fillRect(x + 4 * px, y + 6 * py, 8 * px, 2 * py);
    ctx.fillRect(x + 4 * px, y + 8 * py, 8 * px, 2 * py);

    // --- Body details ---
    ctx.fillStyle = darkColor;
    ctx.fillRect(x + 5 * px, y + 6 * py, 6 * px, 1 * py);
    ctx.fillStyle = detailColor;
    ctx.fillRect(x + 7 * px, y + 7 * py, 2 * px, 2 * py);

    // --- Wings ---
    ctx.fillStyle = wingColor;
    ctx.fillRect(x + 1 * px, y + 8 * py, 3 * px, 3 * py);
    ctx.fillRect(x + 0 * px, y + 9 * py, 2 * px, 3 * py);
    ctx.fillRect(x + 12 * px, y + 8 * py, 3 * px, 3 * py);
    ctx.fillRect(x + 14 * px, y + 9 * py, 2 * px, 3 * py);

    ctx.fillStyle = bodyColor;
    ctx.fillRect(x + 0 * px, y + 10 * py, 1 * px, 2 * py);
    ctx.fillRect(x + 15 * px, y + 10 * py, 1 * px, 2 * py);

    // --- Engine section ---
    ctx.fillStyle = darkColor;
    ctx.fillRect(x + 4 * px, y + 10 * py, 8 * px, 2 * py);

    // Engine nozzles
    ctx.fillStyle = '#444444';
    ctx.fillRect(x + 5 * px, y + 12 * py, 2 * px, 2 * py);
    ctx.fillRect(x + 9 * px, y + 12 * py, 2 * px, 2 * py);

    // Engine glow pixels
    ctx.fillStyle = '#ff6600';
    ctx.fillRect(x + 5 * px, y + 14 * py, 2 * px, 2 * py);
    ctx.fillRect(x + 9 * px, y + 14 * py, 2 * px, 2 * py);
    ctx.fillStyle = '#ffaa00';
    ctx.fillRect(x + 6 * px, y + 15 * py, 1 * px, 2 * py);
    ctx.fillRect(x + 9 * px, y + 15 * py, 1 * px, 2 * py);

    // Body highlights
    ctx.fillStyle = '#88ffdd';
    ctx.fillRect(x + 5 * px, y + 2 * py, 1 * px, 1 * py);
    ctx.fillRect(x + 10 * px, y + 2 * py, 1 * px, 1 * py);

    ctx.restore();
  }

  _drawEngineGlow(ctx, scale) {
    const cx = this.x + this.w / 2;
    const bottom = this.y + this.h;
    const glowSize = (this.turboActive ? 16 : 8) * scale;
    const flickerSize = glowSize + Math.random() * 4 * scale;

    const gradient = ctx.createRadialGradient(cx, bottom, 0, cx, bottom + flickerSize, flickerSize);
    gradient.addColorStop(0, this.turboActive ? 'rgba(255,170,0,0.8)' : 'rgba(255,102,0,0.6)');
    gradient.addColorStop(0.5, this.turboActive ? 'rgba(255,100,0,0.3)' : 'rgba(255,102,0,0.2)');
    gradient.addColorStop(1, 'rgba(255,102,0,0)');

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(cx, bottom, flickerSize, 0, Math.PI * 2);
    ctx.fill();
  }

  _drawShield(ctx, scale) {
    const cx = this.x + this.w / 2;
    const cy = this.y + this.h / 2;
    const radius = Math.max(this.w, this.h) * 0.7;

    ctx.save();

    const alpha = 0.2 + Math.sin(this.shieldFrame * Math.PI / 2) * 0.1;
    ctx.strokeStyle = `rgba(0, 255, 255, ${alpha + 0.3})`;
    ctx.lineWidth = 2 * scale;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = `rgba(0, 255, 255, ${alpha})`;
    ctx.lineWidth = 1 * scale;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.9, 0, Math.PI * 2);
    ctx.stroke();

    const dotSize = 3 * scale;
    ctx.fillStyle = '#00ffff';
    const offsets = [0, Math.PI / 2, Math.PI, Math.PI * 1.5];
    const angleOffset = this.shieldFrame * 0.4;
    for (const a of offsets) {
      const dx = Math.cos(a + angleOffset) * radius;
      const dy = Math.sin(a + angleOffset) * radius;
      ctx.fillRect(cx + dx - dotSize / 2, cy + dy - dotSize / 2, dotSize, dotSize);
    }

    ctx.restore();
  }
}
