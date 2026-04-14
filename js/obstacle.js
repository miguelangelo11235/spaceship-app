// ============================================================
// SPACE DODGE — Obstacles
// 5 types: small/large/spinning meteorites, debris, asteroid field
// ============================================================

const OBSTACLE_COLORS = {
  rockLight: '#aa8866',
  rockMid:   '#886644',
  rockDark:  '#664422',
  rockShadow:'#442211',
  metalLight:'#aaaacc',
  metalMid:  '#888899',
  metalDark: '#555566',
  accent:    '#ff6644',
};

const OBSTACLE_TYPES = ['small', 'large', 'spinning', 'debris', 'field'];

class Obstacle {
  constructor(x, y, w, h, type) {
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
    this.type = type;
    this.rotation = 0;
    this.rotSpeed = 0;
    this.vx = 0;
    this.frame = 0;
    this.animTimer = 0;
  }

  update(dt, scrollSpeed, canvasW, canvasH) {
    this.y += scrollSpeed * dt;
    this.x += this.vx * dt;
    this.rotation += this.rotSpeed * dt;
    this.animTimer += dt * 16.667;
    if (this.animTimer > 200) {
      this.frame = (this.frame + 1) % 4;
      this.animTimer = 0;
    }
  }

  render(ctx, scale) {}
}

class SmallMeteor extends Obstacle {
  constructor(x, y, scale) {
    const size = 24 * scale;
    super(x, y, size, size, 'small');
    this.rotSpeed = (Math.random() - 0.5) * 0.02;
  }

  render(ctx, scale) {
    const px = this.w / 12;
    ctx.save();
    ctx.translate(this.x + this.w / 2, this.y + this.h / 2);
    ctx.rotate(this.rotation);
    const ox = -this.w / 2;
    const oy = -this.h / 2;

    ctx.fillStyle = OBSTACLE_COLORS.rockMid;
    ctx.fillRect(ox + 3 * px, oy + 0 * px, 6 * px, 2 * px);
    ctx.fillRect(ox + 1 * px, oy + 2 * px, 10 * px, 2 * px);
    ctx.fillRect(ox + 0 * px, oy + 4 * px, 12 * px, 4 * px);
    ctx.fillRect(ox + 1 * px, oy + 8 * px, 10 * px, 2 * px);
    ctx.fillRect(ox + 3 * px, oy + 10 * px, 6 * px, 2 * px);

    ctx.fillStyle = OBSTACLE_COLORS.rockLight;
    ctx.fillRect(ox + 3 * px, oy + 1 * px, 3 * px, 1 * px);
    ctx.fillRect(ox + 1 * px, oy + 3 * px, 2 * px, 2 * px);

    ctx.fillStyle = OBSTACLE_COLORS.rockDark;
    ctx.fillRect(ox + 7 * px, oy + 6 * px, 4 * px, 2 * px);
    ctx.fillRect(ox + 5 * px, oy + 8 * px, 5 * px, 2 * px);

    ctx.fillStyle = OBSTACLE_COLORS.rockShadow;
    ctx.fillRect(ox + 4 * px, oy + 4 * px, 3 * px, 2 * px);

    ctx.restore();
  }
}

class LargeMeteor extends Obstacle {
  constructor(x, y, scale) {
    const size = 48 * scale;
    super(x, y, size, size, 'large');
    this.rotSpeed = (Math.random() - 0.5) * 0.01;
  }

  render(ctx, scale) {
    const px = this.w / 16;
    ctx.save();
    ctx.translate(this.x + this.w / 2, this.y + this.h / 2);
    ctx.rotate(this.rotation);
    const ox = -this.w / 2;
    const oy = -this.h / 2;

    ctx.fillStyle = OBSTACLE_COLORS.rockMid;
    ctx.fillRect(ox + 4 * px, oy + 0 * px, 8 * px, 2 * px);
    ctx.fillRect(ox + 2 * px, oy + 2 * px, 12 * px, 2 * px);
    ctx.fillRect(ox + 1 * px, oy + 4 * px, 14 * px, 2 * px);
    ctx.fillRect(ox + 0 * px, oy + 6 * px, 16 * px, 4 * px);
    ctx.fillRect(ox + 1 * px, oy + 10 * px, 14 * px, 2 * px);
    ctx.fillRect(ox + 2 * px, oy + 12 * px, 12 * px, 2 * px);
    ctx.fillRect(ox + 4 * px, oy + 14 * px, 8 * px, 2 * px);

    ctx.fillStyle = OBSTACLE_COLORS.rockLight;
    ctx.fillRect(ox + 4 * px, oy + 1 * px, 4 * px, 2 * px);
    ctx.fillRect(ox + 2 * px, oy + 4 * px, 3 * px, 2 * px);

    ctx.fillStyle = OBSTACLE_COLORS.rockDark;
    ctx.fillRect(ox + 9 * px, oy + 8 * px, 5 * px, 3 * px);
    ctx.fillRect(ox + 7 * px, oy + 11 * px, 6 * px, 2 * px);

    ctx.fillStyle = OBSTACLE_COLORS.rockShadow;
    ctx.fillRect(ox + 5 * px, oy + 5 * px, 3 * px, 2 * px);
    ctx.fillRect(ox + 10 * px, oy + 3 * px, 2 * px, 2 * px);
    ctx.fillRect(ox + 3 * px, oy + 9 * px, 3 * px, 2 * px);

    ctx.restore();
  }
}

class SpinningMeteor extends Obstacle {
  constructor(x, y, scale) {
    const size = 28 * scale;
    super(x, y, size, size, 'spinning');
    this.rotSpeed = 0.05 + Math.random() * 0.05;
    this.zigzagTimer = 0;
    this.zigzagDir = Math.random() > 0.5 ? 1 : -1;
    this.lateralSpeed = (1 + Math.random()) * scale;
  }

  update(dt, scrollSpeed, canvasW, canvasH) {
    super.update(dt, scrollSpeed, canvasW, canvasH);
    this.zigzagTimer += dt * 16.667;
    if (this.zigzagTimer > 800) {
      this.zigzagDir *= -1;
      this.zigzagTimer = 0;
    }
    this.x += this.zigzagDir * this.lateralSpeed * dt;
    if (this.x < 0 || this.x + this.w > canvasW) {
      this.zigzagDir *= -1;
      this.x = Math.max(0, Math.min(canvasW - this.w, this.x));
    }
  }

  render(ctx, scale) {
    const px = this.w / 14;
    ctx.save();
    ctx.translate(this.x + this.w / 2, this.y + this.h / 2);
    ctx.rotate(this.rotation);
    const ox = -this.w / 2;
    const oy = -this.h / 2;

    ctx.fillStyle = OBSTACLE_COLORS.rockMid;
    ctx.fillRect(ox + 5 * px, oy + 0 * px, 4 * px, 2 * px);
    ctx.fillRect(ox + 2 * px, oy + 2 * px, 10 * px, 2 * px);
    ctx.fillRect(ox + 0 * px, oy + 4 * px, 14 * px, 3 * px);
    ctx.fillRect(ox + 1 * px, oy + 7 * px, 12 * px, 3 * px);
    ctx.fillRect(ox + 3 * px, oy + 10 * px, 8 * px, 2 * px);
    ctx.fillRect(ox + 5 * px, oy + 12 * px, 4 * px, 2 * px);

    const glowAlpha = 0.5 + Math.sin(this.rotation * 5) * 0.3;
    ctx.fillStyle = `rgba(255, 100, 68, ${glowAlpha})`;
    ctx.fillRect(ox + 6 * px, oy + 3 * px, 1 * px, 5 * px);
    ctx.fillRect(ox + 4 * px, oy + 6 * px, 6 * px, 1 * px);

    ctx.fillStyle = OBSTACLE_COLORS.rockLight;
    ctx.fillRect(ox + 3 * px, oy + 2 * px, 3 * px, 1 * px);

    ctx.restore();
  }
}

class SpaceDebris extends Obstacle {
  constructor(x, y, scale) {
    const w = 30 * scale;
    const h = 20 * scale;
    super(x, y, w, h, 'debris');
    this.rotSpeed = (Math.random() - 0.5) * 0.03;
    this.erraticTimer = 0;
    this.vx = (Math.random() - 0.5) * 2 * scale;
  }

  update(dt, scrollSpeed, canvasW, canvasH) {
    super.update(dt, scrollSpeed, canvasW, canvasH);
    this.erraticTimer += dt * 16.667;
    if (this.erraticTimer > 500 + Math.random() * 500) {
      this.vx = (Math.random() - 0.5) * 3 * (this.w / 30);
      this.erraticTimer = 0;
    }
    this.x += this.vx * dt;
    if (this.x < 0 || this.x + this.w > canvasW) {
      this.vx *= -1;
      this.x = Math.max(0, Math.min(canvasW - this.w, this.x));
    }
  }

  render(ctx, scale) {
    const px = this.w / 15;
    const py = this.h / 10;
    ctx.save();
    ctx.translate(this.x + this.w / 2, this.y + this.h / 2);
    ctx.rotate(this.rotation);
    const ox = -this.w / 2;
    const oy = -this.h / 2;

    ctx.fillStyle = OBSTACLE_COLORS.metalMid;
    ctx.fillRect(ox + 5 * px, oy + 2 * py, 5 * px, 6 * py);

    ctx.fillStyle = '#334466';
    ctx.fillRect(ox + 0 * px, oy + 3 * py, 5 * px, 4 * py);
    ctx.fillRect(ox + 10 * px, oy + 3 * py, 5 * px, 4 * py);

    ctx.fillStyle = '#446688';
    ctx.fillRect(ox + 2 * px, oy + 3 * py, 1 * px, 4 * py);
    ctx.fillRect(ox + 12 * px, oy + 3 * py, 1 * px, 4 * py);

    ctx.fillStyle = OBSTACLE_COLORS.metalLight;
    ctx.fillRect(ox + 7 * px, oy + 0 * py, 1 * px, 2 * py);

    const blink = Math.sin(this.rotation * 10) > 0;
    if (blink) {
      ctx.fillStyle = '#ff2244';
      ctx.fillRect(ox + 7 * px, oy + 0 * py, 1 * px, 1 * py);
    }

    ctx.fillStyle = OBSTACLE_COLORS.metalDark;
    ctx.fillRect(ox + 6 * px, oy + 5 * py, 3 * px, 2 * py);

    ctx.restore();
  }
}

class AsteroidField extends Obstacle {
  constructor(x, y, scale) {
    const w = 120 * scale;
    const h = 80 * scale;
    super(x, y, w, h, 'field');

    this.asteroids = [];
    const count = 5 + Math.floor(Math.random() * 4);
    for (let i = 0; i < count; i++) {
      this.asteroids.push({
        rx: Math.random() * (w - 20 * scale),
        ry: Math.random() * (h - 20 * scale),
        size: (12 + Math.random() * 12) * scale,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.02,
      });
    }
  }

  update(dt, scrollSpeed, canvasW, canvasH) {
    super.update(dt, scrollSpeed, canvasW, canvasH);
    for (const a of this.asteroids) {
      a.rot += a.rotSpeed * dt;
    }
  }

  render(ctx, scale) {
    for (const a of this.asteroids) {
      const ax = this.x + a.rx;
      const ay = this.y + a.ry;
      const s = a.size;
      const px = s / 8;

      ctx.save();
      ctx.translate(ax + s / 2, ay + s / 2);
      ctx.rotate(a.rot);
      const ox = -s / 2;
      const oy = -s / 2;

      ctx.fillStyle = OBSTACLE_COLORS.rockMid;
      ctx.fillRect(ox + 2 * px, oy + 0 * px, 4 * px, 1 * px);
      ctx.fillRect(ox + 1 * px, oy + 1 * px, 6 * px, 2 * px);
      ctx.fillRect(ox + 0 * px, oy + 3 * px, 8 * px, 2 * px);
      ctx.fillRect(ox + 1 * px, oy + 5 * px, 6 * px, 2 * px);
      ctx.fillRect(ox + 2 * px, oy + 7 * px, 4 * px, 1 * px);

      ctx.fillStyle = OBSTACLE_COLORS.rockLight;
      ctx.fillRect(ox + 2 * px, oy + 1 * px, 2 * px, 1 * px);

      ctx.fillStyle = OBSTACLE_COLORS.rockDark;
      ctx.fillRect(ox + 4 * px, oy + 4 * px, 3 * px, 2 * px);

      ctx.restore();
    }
  }
}

function spawnObstacle(canvasWidth, scale) {
  const typeRoll = Math.random();
  let type;
  if (typeRoll < 0.35) type = 'small';
  else if (typeRoll < 0.55) type = 'large';
  else if (typeRoll < 0.75) type = 'spinning';
  else if (typeRoll < 0.90) type = 'debris';
  else type = 'field';

  const margin = 10 * scale;
  let obs;
  switch (type) {
    case 'small': {
      const x = margin + Math.random() * (canvasWidth - 24 * scale - margin * 2);
      obs = new SmallMeteor(x, -30 * scale, scale);
      break;
    }
    case 'large': {
      const x = margin + Math.random() * (canvasWidth - 48 * scale - margin * 2);
      obs = new LargeMeteor(x, -60 * scale, scale);
      break;
    }
    case 'spinning': {
      const x = margin + Math.random() * (canvasWidth - 28 * scale - margin * 2);
      obs = new SpinningMeteor(x, -35 * scale, scale);
      break;
    }
    case 'debris': {
      const x = margin + Math.random() * (canvasWidth - 30 * scale - margin * 2);
      obs = new SpaceDebris(x, -25 * scale, scale);
      break;
    }
    case 'field': {
      const x = Math.random() * (canvasWidth - 120 * scale);
      obs = new AsteroidField(Math.max(0, x), -90 * scale, scale);
      break;
    }
  }
  return obs;
}
