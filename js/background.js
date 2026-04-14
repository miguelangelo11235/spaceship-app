// ============================================================
// SPACE DODGE — Background & Parallax
// 3-layer parallax, 5 landscape zones, decorative elements,
// ambient light system, procedural star generation
// ============================================================

const ZONES = [
  { name: 'Low Orbit',       maxKm: 1000,  bg1: [10,10,30],   bg2: [5,5,20],     starDensity: 1.0, nebula: [30,30,80]    },
  { name: 'Deep Space',      maxKm: 3000,  bg1: [5,5,15],     bg2: [10,5,25],     starDensity: 1.2, nebula: [40,15,60]    },
  { name: 'Danger Zone',     maxKm: 6000,  bg1: [25,8,8],     bg2: [15,5,5],      starDensity: 0.8, nebula: [60,20,10]    },
  { name: 'Electric Nebula', maxKm: 10000, bg1: [10,10,30],   bg2: [20,5,35],     starDensity: 1.5, nebula: [20,60,80]    },
  { name: 'Deep Void',       maxKm: Infinity, bg1: [2,2,5],   bg2: [5,5,8],       starDensity: 0.3, nebula: [10,10,15]    },
];

class Background {
  constructor(game) {
    this.game = game;

    this.starLayers = [
      { stars: [], speed: 0.2, sizeRange: [1, 1.5], count: 80 },  
      { stars: [], speed: 0.5, sizeRange: [1.5, 2.5], count: 50 }, 
      { stars: [], speed: 0.8, sizeRange: [2, 3.5], count: 30 },   
    ];

    this.decoratives = []; 
    this.decorSpawnTimer = 0;

    this.currentZoneIndex = 0;
    this.zoneTransition = 0; 
    this.bgColor = [10, 10, 30];

    this.ambientLight = 0.7;
    this.ambientPhase = 0;

    this.nebulaClouds = [];

    this.lightningTimer = 0;
    this.lightningFlash = 0;
  }

  onResize() {
    this._regenerateStars();
    this.nebulaClouds = this._generateNebulaClouds();
  }

  reset() {
    this.currentZoneIndex = 0;
    this.zoneTransition = 0;
    this.bgColor = [...ZONES[0].bg1];
    this.ambientLight = 0.7;
    this.ambientPhase = 0;
    this.decoratives = [];
    this.decorSpawnTimer = 0;
    this.lightningTimer = 0;
    this.lightningFlash = 0;
    this._regenerateStars();
    this.nebulaClouds = this._generateNebulaClouds();
  }

  _regenerateStars() {
    const w = this.game.canvas.width;
    const h = this.game.canvas.height;
    for (const layer of this.starLayers) {
      layer.stars = [];
      for (let i = 0; i < layer.count; i++) {
        layer.stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          size: layer.sizeRange[0] + Math.random() * (layer.sizeRange[1] - layer.sizeRange[0]),
          twinkle: Math.random() * Math.PI * 2,
          twinkleSpeed: 0.02 + Math.random() * 0.04,
          baseAlpha: 0.4 + Math.random() * 0.6,
        });
      }
    }
  }

  _generateNebulaClouds() {
    const w = this.game.canvas.width;
    const h = this.game.canvas.height;
    const clouds = [];
    for (let i = 0; i < 5; i++) {
      clouds.push({
        x: Math.random() * w,
        y: Math.random() * h * 2 - h,
        radius: 60 + Math.random() * 120,
        alpha: 0.03 + Math.random() * 0.05,
        speed: 0.1 + Math.random() * 0.2,
      });
    }
    return clouds;
  }

  update(dt, scrollSpeed) {
    const w = this.game.canvas.width;
    const h = this.game.canvas.height;
    const scale = this.game.scale;
    const distKm = this.game.distance / 100;

    let targetZone = 0;
    for (let i = 0; i < ZONES.length; i++) {
      if (distKm < ZONES[i].maxKm) { targetZone = i; break; }
    }
    if (targetZone !== this.currentZoneIndex) {
      this.currentZoneIndex = targetZone;
    }
    
    const zone = ZONES[this.currentZoneIndex];
    for (let i = 0; i < 3; i++) {
      this.bgColor[i] += (zone.bg1[i] - this.bgColor[i]) * 0.005 * dt;
    }

    this.ambientPhase += dt * 0.001;
    this.ambientLight = 0.6 + Math.sin(this.ambientPhase) * 0.2 +
      Math.sin(this.ambientPhase * 0.3) * 0.15;
    this.ambientLight = Math.max(0.2, Math.min(1.0, this.ambientLight));

    for (const layer of this.starLayers) {
      for (const star of layer.stars) {
        star.y += scrollSpeed * layer.speed * dt;
        star.twinkle += star.twinkleSpeed * dt;
        if (star.y > h + 10) {
          star.y = -5;
          star.x = Math.random() * w;
        }
      }
    }

    for (const cloud of this.nebulaClouds) {
      cloud.y += scrollSpeed * 0.15 * dt;
      if (cloud.y - cloud.radius > h) {
        cloud.y = -cloud.radius;
        cloud.x = Math.random() * w;
        cloud.radius = 60 + Math.random() * 120;
      }
    }

    this.decorSpawnTimer += dt * 16.667;
    if (this.decorSpawnTimer > 5000 + Math.random() * 5000) {
      this._spawnDecorative(w, h, scale);
      this.decorSpawnTimer = 0;
    }

    for (let i = this.decoratives.length - 1; i >= 0; i--) {
      const d = this.decoratives[i];
      d.y += (scrollSpeed * d.speedMult + d.vy) * dt;
      d.x += d.vx * dt;
      d.phase += dt * 0.01;
      if (d.y > h + 100 || d.x < -200 || d.x > w + 200) {
        this.decoratives.splice(i, 1);
      }
    }

    if (this.currentZoneIndex === 3) {
      this.lightningTimer += dt * 16.667;
      if (this.lightningTimer > 2000 + Math.random() * 4000) {
        this.lightningFlash = 1.0;
        this.lightningTimer = 0;
      }
    }
    if (this.lightningFlash > 0) {
      this.lightningFlash -= dt * 0.05;
      if (this.lightningFlash < 0) this.lightningFlash = 0;
    }
  }

  render(ctx, w, h) {
    const scale = this.game.scale;
    const ambient = this.ambientLight;

    const r = Math.round(this.bgColor[0] * ambient);
    const g = Math.round(this.bgColor[1] * ambient);
    const b = Math.round(this.bgColor[2] * ambient);
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(0, 0, w, h);

    if (this.lightningFlash > 0) {
      ctx.fillStyle = `rgba(120, 140, 255, ${this.lightningFlash * 0.15})`;
      ctx.fillRect(0, 0, w, h);
    }

    const zone = ZONES[this.currentZoneIndex];
    for (const cloud of this.nebulaClouds) {
      const grad = ctx.createRadialGradient(cloud.x, cloud.y, 0, cloud.x, cloud.y, cloud.radius * scale);
      grad.addColorStop(0, `rgba(${zone.nebula[0]},${zone.nebula[1]},${zone.nebula[2]},${cloud.alpha * ambient})`);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(cloud.x - cloud.radius * scale, cloud.y - cloud.radius * scale,
        cloud.radius * 2 * scale, cloud.radius * 2 * scale);
    }

    for (const layer of this.starLayers) {
      const zoneDensity = zone.starDensity;
      for (const star of layer.stars) {
        const twinkleAlpha = star.baseAlpha + Math.sin(star.twinkle) * 0.3;
        const alpha = Math.max(0.1, twinkleAlpha * ambient * zoneDensity);
        ctx.globalAlpha = alpha;

        if (layer.speed < 0.3) {
          ctx.fillStyle = '#8888cc'; 
        } else if (layer.speed < 0.6) {
          ctx.fillStyle = '#aaaaee'; 
        } else {
          ctx.fillStyle = '#ffffff'; 
        }

        const s = star.size * scale;
        ctx.fillRect(star.x, star.y, s, s);

        if (star.size > 2.5) {
          ctx.fillRect(star.x - s * 0.5, star.y + s * 0.25, s * 2, s * 0.5);
          ctx.fillRect(star.x + s * 0.25, star.y - s * 0.5, s * 0.5, s * 2);
        }
      }
    }
    ctx.globalAlpha = 1;

    for (const d of this.decoratives) {
      this._renderDecorative(ctx, d, scale, ambient);
    }
  }

  _spawnDecorative(w, h, scale) {
    const roll = Math.random();
    let type;
    if (roll < 0.30) type = 'planet';
    else if (roll < 0.50) type = 'comet';
    else if (roll < 0.70) type = 'alienShip';
    else if (roll < 0.85) type = 'satellite';
    else type = 'planetRings';

    const d = {
      type, x: 0, y: 0, vx: 0, vy: 0, speedMult: 0.1, size: 0,
      phase: Math.random() * Math.PI * 2, color1: '', color2: '', color3: '',
    };

    switch (type) {
      case 'planet':
        d.size = (30 + Math.random() * 40) * scale;
        d.x = Math.random() * w;
        d.y = -d.size;
        d.speedMult = 0.05 + Math.random() * 0.1;
        d.color1 = this._randomPlanetColor();
        d.color2 = this._darkenColor(d.color1, 0.6);
        break;
      case 'planetRings':
        d.size = (40 + Math.random() * 50) * scale;
        d.x = Math.random() * w;
        d.y = -d.size;
        d.speedMult = 0.04 + Math.random() * 0.08;
        d.color1 = this._randomPlanetColor();
        d.color2 = this._darkenColor(d.color1, 0.6);
        d.color3 = 'rgba(200,200,200,0.3)';
        break;
      case 'comet':
        d.size = (4 + Math.random() * 6) * scale;
        d.x = Math.random() * w;
        d.y = -20;
        d.vx = (Math.random() - 0.5) * 4 * scale;
        d.vy = 3 + Math.random() * 4;
        d.speedMult = 0.3;
        d.color1 = '#ffffff';
        d.color2 = '#aaccff';
        break;
      case 'alienShip':
        d.size = (12 + Math.random() * 8) * scale;
        const fromLeft = Math.random() > 0.5;
        d.x = fromLeft ? -d.size : w + d.size;
        d.y = Math.random() * h * 0.5;
        d.vx = fromLeft ? (1 + Math.random() * 2) * scale : -(1 + Math.random() * 2) * scale;
        d.speedMult = 0.1;
        d.color1 = '#88ff88';
        d.color2 = '#448844';
        break;
      case 'satellite':
        d.size = (8 + Math.random() * 6) * scale;
        d.x = Math.random() * w;
        d.y = -d.size;
        d.speedMult = 0.15 + Math.random() * 0.1;
        d.vx = (Math.random() - 0.5) * 0.5 * scale;
        d.color1 = '#aaaacc';
        d.color2 = '#334466';
        break;
    }

    this.decoratives.push(d);
  }

  _renderDecorative(ctx, d, scale, ambient) {
    ctx.globalAlpha = 0.5 * ambient;

    switch (d.type) {
      case 'planet': {
        const r = d.size / 2;
        ctx.fillStyle = d.color1;
        ctx.beginPath();
        ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = d.color2;
        ctx.beginPath();
        ctx.arc(d.x + r * 0.3, d.y + r * 0.1, r * 0.85, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.15)';
        ctx.beginPath();
        ctx.arc(d.x - r * 0.25, d.y - r * 0.25, r * 0.4, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'planetRings': {
        const r = d.size / 2;
        ctx.fillStyle = d.color1;
        ctx.beginPath();
        ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = d.color2;
        ctx.beginPath();
        ctx.arc(d.x + r * 0.2, d.y, r * 0.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = d.color3;
        ctx.lineWidth = 2 * scale;
        ctx.beginPath();
        ctx.ellipse(d.x, d.y, r * 1.5, r * 0.3, 0.2, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
      case 'comet': {
        ctx.globalAlpha = 0.3 * ambient;
        ctx.fillStyle = d.color2;
        for (let i = 1; i <= 8; i++) {
          const s = d.size * (1 - i * 0.1);
          ctx.fillRect(d.x - d.vx * i * 1.5 - s / 2, d.y - d.vy * i * 0.5 - s / 2, s, s);
        }
        ctx.globalAlpha = 0.8 * ambient;
        ctx.fillStyle = d.color1;
        ctx.fillRect(d.x - d.size / 2, d.y - d.size / 2, d.size, d.size);
        break;
      }
      case 'alienShip': {
        const px = d.size / 8;
        ctx.fillStyle = d.color2;
        ctx.fillRect(d.x - 3 * px, d.y, 6 * px, 2 * px);
        ctx.fillStyle = d.color1;
        ctx.fillRect(d.x - 2 * px, d.y - px, 4 * px, px);
        ctx.fillRect(d.x - px, d.y - 2 * px, 2 * px, px);
        if (Math.sin(d.phase * 10) > 0) {
          ctx.fillStyle = '#ff4444';
          ctx.fillRect(d.x - px * 0.5, d.y - 2 * px, px, px);
        }
        break;
      }
      case 'satellite': {
        const px = d.size / 6;
        ctx.fillStyle = d.color1;
        ctx.fillRect(d.x - px, d.y - 2 * px, 2 * px, 4 * px);
        ctx.fillStyle = d.color2;
        ctx.fillRect(d.x - 3 * px, d.y - px, 2 * px, 2 * px);
        ctx.fillRect(d.x + px, d.y - px, 2 * px, 2 * px);
        break;
      }
    }
    ctx.globalAlpha = 1;
  }

  _randomPlanetColor() {
    const palettes = [
      '#8866aa', '#66aa88', '#aa6644', '#6688aa',
      '#886644', '#448888', '#884466', '#668844',
    ];
    return palettes[Math.floor(Math.random() * palettes.length)];
  }

  _darkenColor(hex, factor) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgb(${Math.round(r * factor)},${Math.round(g * factor)},${Math.round(b * factor)})`;
  }
}
