// ============================================================
// SPACE DODGE — Collectible Items
// 5 types: small/large battery, turbo, shield, multiplier
// ============================================================

const ITEM_DEFS = {
  medkit:        { color: '#ffffff', glowColor: 'rgba(255,50,50,0.3)',   label: '+1 HP', w: 22, h: 22 },
  battery_small: { color: '#44ff88', glowColor: 'rgba(68,255,136,0.3)', label: '+15', w: 18, h: 22 },
  battery_large: { color: '#ffcc44', glowColor: 'rgba(255,204,68,0.3)', label: '+30', w: 20, h: 24 },
  turbo_powerup: { color: '#4488ff', glowColor: 'rgba(68,136,255,0.3)', label: 'TURBO', w: 20, h: 24 },
  shield:        { color: '#00ffff', glowColor: 'rgba(0,255,255,0.3)',   label: 'SHIELD', w: 22, h: 22 },
  multiplier:    { color: '#ffcc00', glowColor: 'rgba(255,204,0,0.3)',   label: 'x2', w: 22, h: 22 },
};

class Item {
  constructor(x, y, type, scale) {
    const def = ITEM_DEFS[type];
    this.x = x;
    this.y = y;
    this.type = type;
    this.w = def.w * scale;
    this.h = def.h * scale;
    this.color = def.color;
    this.glowColor = def.glowColor;
    this.label = def.label;

    this.blinkTimer = 0;
    this.blinkOn = true;
    this.floatPhase = Math.random() * Math.PI * 2;
  }

  update(dt, scrollSpeed) {
    this.y += scrollSpeed * dt;
    this.floatPhase += dt * 0.05;
    this.blinkTimer += dt * 16.667;
    if (this.blinkTimer > 300) {
      this.blinkOn = !this.blinkOn;
      this.blinkTimer = 0;
    }
  }

  render(ctx, scale) {
    const floatOffset = Math.sin(this.floatPhase) * 3 * scale;
    const drawY = this.y + floatOffset;

    if (this.blinkOn) {
      ctx.fillStyle = this.glowColor;
      ctx.beginPath();
      ctx.arc(this.x + this.w / 2, drawY + this.h / 2, this.w * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }

    switch (this.type) {
      case 'medkit':
        this._drawMedkit(ctx, this.x, drawY, scale);
        break;
      case 'battery_small':
        this._drawBattery(ctx, this.x, drawY, scale, '#44ff88', '#22aa55');
        break;
      case 'battery_large':
        this._drawBattery(ctx, this.x, drawY, scale, '#ffcc44', '#cc9922');
        break;
      case 'turbo_powerup':
        this._drawLightning(ctx, this.x, drawY, scale);
        break;
      case 'shield':
        this._drawShieldOrb(ctx, this.x, drawY, scale);
        break;
      case 'multiplier':
        this._drawStar(ctx, this.x, drawY, scale);
        break;
    }
  }

  _drawBattery(ctx, x, y, scale, mainColor, darkColor) {
    const px = this.w / 10;
    const py = this.h / 12;

    ctx.fillStyle = darkColor;
    ctx.fillRect(x + 3 * px, y + 0 * py, 4 * px, 2 * py);

    ctx.fillStyle = mainColor;
    ctx.fillRect(x + 1 * px, y + 2 * py, 8 * px, 8 * py);

    ctx.fillStyle = darkColor;
    ctx.fillRect(x + 1 * px, y + 2 * py, 8 * px, 1 * py);
    ctx.fillRect(x + 1 * px, y + 9 * py, 8 * px, 1 * py);
    ctx.fillRect(x + 1 * px, y + 2 * py, 1 * px, 8 * py);
    ctx.fillRect(x + 8 * px, y + 2 * py, 1 * px, 8 * py);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x + 4 * px, y + 4 * py, 2 * px, 4 * py);
    ctx.fillRect(x + 3 * px, y + 5 * py, 4 * px, 2 * py);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x + 2 * px, y + 10 * py, 6 * px, 1 * py);
  }

  _drawLightning(ctx, x, y, scale) {
    const px = this.w / 12;
    const py = this.h / 14;

    ctx.fillStyle = '#4488ff';
    ctx.fillRect(x + 6 * px, y + 0 * py, 4 * px, 2 * py);
    ctx.fillRect(x + 4 * px, y + 2 * py, 4 * px, 2 * py);
    ctx.fillRect(x + 2 * px, y + 4 * py, 8 * px, 2 * py);
    ctx.fillRect(x + 5 * px, y + 6 * py, 4 * px, 2 * py);
    ctx.fillRect(x + 4 * px, y + 8 * py, 4 * px, 2 * py);
    ctx.fillRect(x + 2 * px, y + 10 * py, 4 * px, 2 * py);
    ctx.fillRect(x + 1 * px, y + 12 * py, 3 * px, 2 * py);

    ctx.fillStyle = '#aaccff';
    ctx.fillRect(x + 5 * px, y + 4 * py, 3 * px, 1 * py);
    ctx.fillRect(x + 5 * px, y + 7 * py, 2 * px, 1 * py);

    if (this.blinkOn) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x + 7 * px, y + 1 * py, 1 * px, 1 * py);
      ctx.fillRect(x + 2 * px, y + 9 * py, 1 * px, 1 * py);
    }
  }

  _drawShieldOrb(ctx, x, y, scale) {
    const cx = x + this.w / 2;
    const cy = y + this.h / 2;
    const r = this.w / 2;
    const px = this.w / 12;

    ctx.strokeStyle = '#00ffff';
    ctx.lineWidth = 2 * scale;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.85, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = 'rgba(0, 255, 255, 0.25)';
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#00ffff';
    ctx.fillRect(cx - px, cy - 2 * px, 2 * px, 4 * px);
    ctx.fillRect(cx - 2 * px, cy - px, 4 * px, 2 * px);

    if (this.blinkOn) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx + 3 * px, cy - 3 * px, px, px);
      ctx.fillRect(cx - 4 * px, cy + 2 * px, px, px);
    }
  }

  _drawStar(ctx, x, y, scale) {
    const cx = x + this.w / 2;
    const cy = y + this.h / 2;
    const px = this.w / 12;

    ctx.fillStyle = '#ffcc00';
    ctx.fillRect(cx - px, cy - 5 * px, 2 * px, 10 * px);
    ctx.fillRect(cx - 5 * px, cy - px, 10 * px, 2 * px);
    ctx.fillRect(cx - 3 * px, cy - 3 * px, 2 * px, 2 * px);
    ctx.fillRect(cx + 1 * px, cy - 3 * px, 2 * px, 2 * px);
    ctx.fillRect(cx - 3 * px, cy + 1 * px, 2 * px, 2 * px);
    ctx.fillRect(cx + 1 * px, cy + 1 * px, 2 * px, 2 * px);

    ctx.fillStyle = '#fff3aa';
    ctx.fillRect(cx - px, cy - px, 2 * px, 2 * px);

    if (this.blinkOn) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx - px * 0.5, cy - 5 * px, px, px);
    }
  }

  _drawMedkit(ctx, x, y, scale) {
    const px = this.w / 12;
    const py = this.h / 12;

    // White box
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x + 2 * px, y + 2 * py, 8 * px, 8 * py);
    
    // Shadow/Border
    ctx.fillStyle = '#cccccc';
    ctx.fillRect(x + 2 * px, y + 10 * py, 8 * px, 1 * py);
    ctx.fillRect(x + 10 * px, y + 2 * py, 1 * px, 9 * py);

    // Red Cross
    ctx.fillStyle = '#ff2244';
    ctx.fillRect(x + 5 * px, y + 4 * py, 2 * px, 4 * py);
    ctx.fillRect(x + 4 * px, y + 5 * py, 4 * px, 2 * py);

    if (this.blinkOn) {
      ctx.fillStyle = '#ffaaaa';
      ctx.fillRect(x + 5 * px, y + 5 * py, 1 * px, 1 * py);
    }
  }
}

function spawnItem(canvasWidth, scale) {
  const roll = Math.random();
  let type;
  if (roll < 0.10) type = 'medkit'; // 10% chance
  else if (roll < 0.35) type = 'battery_small';
  else if (roll < 0.55) type = 'battery_large';
  else if (roll < 0.70) type = 'turbo_powerup';
  else if (roll < 0.85) type = 'shield';
  else type = 'multiplier';

  const def = ITEM_DEFS[type];
  const w = def.w * scale;
  const x = 10 * scale + Math.random() * (canvasWidth - w - 20 * scale);
  const y = -30 * scale;

  return new Item(x, y, type, scale);
}
