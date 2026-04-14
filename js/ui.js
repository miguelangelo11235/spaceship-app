// ============================================================
// SPACE DODGE — UI Manager
// All screens (Menu, HUD, Pause, Game Over, Leaderboard)
// rendered on Canvas  •  Click/tap hit detection
// ============================================================

let _buttons = {};

class UI {
  constructor(game) {
    this.game = game;
    this.menuShipY = 0;
    this.menuShipPhase = 0;
    this.cursorBlink = 0;
  }

  drawMenuScreen(ctx, w, h, time) {
    const scale = this.game.scale;
    _buttons = {};

    const titleSize = Math.max(10, Math.floor(20 * scale));
    ctx.font = `${titleSize}px 'Press Start 2P', monospace`;
    ctx.textAlign = 'center';

    const glowAlpha = 0.5 + Math.sin(time / 500) * 0.3;
    ctx.shadowColor = `rgba(0, 255, 204, ${glowAlpha})`;
    ctx.shadowBlur = 20 * scale;
    ctx.fillStyle = '#00ffcc';
    ctx.fillText('SPACE', w / 2, h * 0.22);
    ctx.fillText('DODGE', w / 2, h * 0.22 + titleSize * 1.5);

    ctx.shadowBlur = 0;

    const subSize = Math.max(6, Math.floor(7 * scale));
    ctx.font = `${subSize}px 'Press Start 2P', monospace`;
    ctx.fillStyle = '#8080aa';
    ctx.fillText('16-BIT ARCADE', w / 2, h * 0.22 + titleSize * 2.8);

    this.menuShipPhase += 0.03;
    const shipY = h * 0.48 + Math.sin(this.menuShipPhase) * 8 * scale;
    this.game.player.w = CONFIG.PLAYER_WIDTH * scale;
    this.game.player.h = CONFIG.PLAYER_HEIGHT * scale;
    this.game.player.x = w / 2 - this.game.player.w / 2;
    this.game.player.y = shipY;
    this.game.player._drawShip(ctx, this.game.player.x, this.game.player.y,
      this.game.player.w, this.game.player.h, 0, false);
    this.game.player._drawEngineGlow(ctx, scale);

    const btnW = 180 * scale;
    const btnH = 44 * scale;
    const btnX = w / 2 - btnW / 2;
    const btnY = h * 0.64;

    const pulseAlpha = 0.7 + Math.sin(time / 300) * 0.3;
    this._drawButton(ctx, btnX, btnY, btnW, btnH, 'PLAY', pulseAlpha, scale);
    _buttons['play'] = { x: btnX, y: btnY, w: btnW, h: btnH };

    const lbY = btnY + btnH + 16 * scale;
    this._drawButton(ctx, btnX, lbY, btnW, btnH, 'LEADERBOARD', 0.7, scale);
    _buttons['leaderboard'] = { x: btnX, y: lbY, w: btnW, h: btnH };

    const infoSize = Math.max(5, Math.floor(6 * scale));
    ctx.font = `${infoSize}px 'Press Start 2P', monospace`;
    ctx.fillStyle = '#5555aa';
    ctx.textAlign = 'center';
    ctx.fillText('ARROWS/WASD: MOVE', w / 2, h * 0.86);
    ctx.fillText('SPACE: TURBO  P: PAUSE', w / 2, h * 0.86 + infoSize * 2);

    ctx.fillStyle = '#333355';
    ctx.fillText('v1.0', w / 2, h * 0.96);
  }

  drawHUD(ctx, w, h, game) {
    const scale = game.scale;
    const fontSize = Math.max(6, Math.floor(8 * scale));
    const smallFont = Math.max(5, Math.floor(6 * scale));
    const padding = 10 * scale;

    ctx.textAlign = 'left';

    ctx.font = `${fontSize}px 'Press Start 2P', monospace`;
    ctx.fillStyle = '#ffcc00';
    ctx.fillText(`SCORE: ${game.score}`, padding, padding + fontSize);

    ctx.font = `${smallFont}px 'Press Start 2P', monospace`;
    ctx.fillStyle = '#8080aa';
    const distKm = Math.floor(game.distance / 100);
    ctx.fillText(`DIST: ${distKm} KM`, padding, padding + fontSize + smallFont + 8 * scale);

    // --- Lives ---
    const lifeSize = 12 * scale;
    const lifeY = padding + fontSize * 2 + smallFont + 12 * scale;
    for (let i = 0; i < CONFIG.MAX_LIVES; i++) {
      ctx.fillStyle = i < game.lives ? '#ff2244' : '#552233';
      ctx.fillRect(padding + i * (lifeSize + 4 * scale), lifeY, lifeSize, lifeSize);
      ctx.fillStyle = i < game.lives ? '#ffaaaa' : '#331122';
      ctx.fillRect(padding + 2 * scale + i * (lifeSize + 4 * scale), lifeY + 2 * scale, 3 * scale, 3 * scale);
    }

    const barW = 120 * scale;
    const barH = 12 * scale;
    const barX = w - barW - padding;
    const barY = padding;

    ctx.fillStyle = '#888888';
    ctx.fillRect(barX - 10 * scale, barY + 2 * scale, 8 * scale, barH - 4 * scale);
    ctx.fillRect(barX - 12 * scale, barY + 4 * scale, 3 * scale, barH - 8 * scale);

    ctx.fillStyle = '#222244';
    ctx.fillRect(barX, barY, barW, barH);

    const energyRatio = game.player.energy / CONFIG.ENERGY_MAX;
    let barColor;
    if (energyRatio > 0.5) barColor = '#00ff44';
    else if (energyRatio > 0.25) barColor = '#ffcc00';
    else {
      barColor = Math.sin(Date.now() / 150) > 0 ? '#ff2244' : '#991133';
    }
    ctx.fillStyle = barColor;
    ctx.fillRect(barX + 1, barY + 1, (barW - 2) * energyRatio, barH - 2);

    ctx.strokeStyle = '#4444aa';
    ctx.lineWidth = 1;
    ctx.strokeRect(barX, barY, barW, barH);

    ctx.font = `${smallFont}px 'Press Start 2P', monospace`;
    ctx.fillStyle = '#e0e0ff';
    ctx.textAlign = 'right';
    ctx.fillText(`${Math.ceil(game.player.energy)}`, barX - 14 * scale, barY + barH - 2 * scale);

    const turboY = barY + barH + 8 * scale;
    const dotR = 6 * scale;
    ctx.textAlign = 'right';
    ctx.font = `${smallFont}px 'Press Start 2P', monospace`;
    ctx.fillStyle = '#8080aa';
    ctx.fillText('TURBO', w - padding, turboY + dotR);

    for (let i = 0; i < CONFIG.TURBO_CHARGES_MAX; i++) {
      const dotX = w - padding - 50 * scale - i * (dotR * 2 + 4 * scale);
      ctx.beginPath();
      ctx.arc(dotX, turboY + dotR / 2, dotR, 0, Math.PI * 2);
      if (i < game.player.turboCharges) {
        ctx.fillStyle = '#00ffcc';
        ctx.fill();
        ctx.shadowColor = 'rgba(0,255,204,0.5)';
        ctx.shadowBlur = 6;
      } else {
        ctx.fillStyle = '#333355';
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#4444aa';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    const powerY = turboY + dotR * 2 + 8 * scale;
    let powerX = w - padding;
    ctx.textAlign = 'right';

    if (game.player.shieldActive) {
      ctx.font = `${smallFont}px 'Press Start 2P', monospace`;
      ctx.fillStyle = '#00ffff';
      const secs = Math.ceil(game.player.shieldTimer / 1000);
      ctx.fillText(`SHIELD ${secs}s`, powerX, powerY);
    }

    if (game.multiplier > 1) {
      ctx.font = `${smallFont}px 'Press Start 2P', monospace`;
      ctx.fillStyle = '#ffcc00';
      const secs = Math.ceil(game.multiplierTimer / 1000);
      const yOff = game.player.shieldActive ? smallFont + 4 * scale : 0;
      ctx.fillText(`x${game.multiplier} ${secs}s`, powerX, powerY + yOff);
    }

    if (game.waveActive) {
      ctx.textAlign = 'center';
      ctx.font = `${fontSize}px 'Press Start 2P', monospace`;
      const warn = Math.sin(Date.now() / 200) > 0;
      ctx.fillStyle = warn ? '#ff2244' : '#ff6644';
      ctx.fillText('⚠ WAVE ⚠', w / 2, h * 0.12);
    }

    ctx.textAlign = 'left';
  }

  drawPauseScreen(ctx, w, h) {
    const scale = this.game.scale;
    _buttons = {};

    ctx.fillStyle = 'rgba(0, 0, 10, 0.75)';
    ctx.fillRect(0, 0, w, h);

    const titleSize = Math.max(10, Math.floor(18 * scale));
    ctx.font = `${titleSize}px 'Press Start 2P', monospace`;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#e0e0ff';
    ctx.fillText('PAUSED', w / 2, h * 0.3);

    const btnW = 180 * scale;
    const btnH = 40 * scale;
    const btnX = w / 2 - btnW / 2;

    const continueY = h * 0.42;
    this._drawButton(ctx, btnX, continueY, btnW, btnH, 'CONTINUE', 0.9, scale);
    _buttons['continue'] = { x: btnX, y: continueY, w: btnW, h: btnH };

    const restartY = continueY + btnH + 12 * scale;
    this._drawButton(ctx, btnX, restartY, btnW, btnH, 'RESTART', 0.7, scale);
    _buttons['restart'] = { x: btnX, y: restartY, w: btnW, h: btnH };

    const quitY = restartY + btnH + 12 * scale;
    this._drawButton(ctx, btnX, quitY, btnW, btnH, 'QUIT', 0.7, scale);
    _buttons['quit'] = { x: btnX, y: quitY, w: btnW, h: btnH };

    ctx.textAlign = 'left';
  }

  drawGameOverScreen(ctx, w, h, game) {
    const scale = game.scale;
    _buttons = {};

    ctx.fillStyle = 'rgba(0, 0, 10, 0.8)';
    ctx.fillRect(0, 0, w, h);

    const titleSize = Math.max(10, Math.floor(16 * scale));
    const labelSize = Math.max(5, Math.floor(7 * scale));
    const valueSize = Math.max(6, Math.floor(8 * scale));

    ctx.font = `${titleSize}px 'Press Start 2P', monospace`;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff2244';
    ctx.fillText('GAME OVER', w / 2, h * 0.12);

    const data = game.gameOverData;
    if (!data) return;

    let rowY = h * 0.19;
    const rowH = labelSize * 2.5;
    const leftX = w * 0.1;
    const rightX = w * 0.9;

    ctx.font = `${labelSize}px 'Press Start 2P', monospace`;
    ctx.textAlign = 'left';

    ctx.fillStyle = '#8080aa';
    ctx.fillText(`Distance:`, leftX, rowY);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#e0e0ff';
    ctx.fillText(`${data.distKm} km = ${data.distPts} pts`, rightX, rowY);
    rowY += rowH;

    ctx.textAlign = 'left';
    ctx.fillStyle = '#8080aa';
    ctx.fillText(`Broken:`, leftX, rowY);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#e0e0ff';
    ctx.fillText(`${data.obstaclesBroken} x${CONFIG.SCORE_PER_BREAK} = ${data.breakPts}`, rightX, rowY);
    rowY += rowH;

    ctx.textAlign = 'left';
    ctx.fillStyle = '#8080aa';
    ctx.fillText(`Items:`, leftX, rowY);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#e0e0ff';
    ctx.fillText(`${data.itemsCollected} x${CONFIG.SCORE_PER_ITEM} = ${data.itemPts}`, rightX, rowY);
    rowY += rowH;

    ctx.strokeStyle = '#4444aa';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(leftX, rowY);
    ctx.lineTo(rightX, rowY);
    ctx.stroke();
    rowY += rowH * 0.7;

    ctx.font = `${valueSize}px 'Press Start 2P', monospace`;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffcc00';
    ctx.fillText('TOTAL:', leftX, rowY);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#00ffcc';
    ctx.fillText(`${data.total}`, rightX, rowY);
    rowY += rowH * 1.5;

    if (game.saveStatus === '') {
      ctx.font = `${labelSize}px 'Press Start 2P', monospace`;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#8080aa';
      ctx.fillText('ENTER YOUR NAME:', w / 2, rowY);
      rowY += rowH;

      const fieldW = 200 * scale;
      const fieldH = 28 * scale;
      const fieldX = w / 2 - fieldW / 2;
      ctx.fillStyle = '#111133';
      ctx.fillRect(fieldX, rowY - fieldH * 0.7, fieldW, fieldH);
      ctx.strokeStyle = '#4444aa';
      ctx.strokeRect(fieldX, rowY - fieldH * 0.7, fieldW, fieldH);

      this.cursorBlink += 0.05;
      const cursor = Math.sin(this.cursorBlink * 5) > 0 ? '_' : '';
      ctx.font = `${valueSize}px 'Press Start 2P', monospace`;
      ctx.fillStyle = '#00ffcc';
      ctx.textAlign = 'left';
      ctx.fillText(game.playerName + cursor, fieldX + 6 * scale, rowY + 2 * scale);

      _buttons['nameField'] = { x: fieldX, y: rowY - fieldH * 0.7, w: fieldW, h: fieldH };
      rowY += fieldH + 10 * scale;

      const btnW = 200 * scale;
      const btnH = 36 * scale;
      const btnX = w / 2 - btnW / 2;
      const canSave = game.playerName.length > 0;
      const alpha = canSave ? 0.9 : 0.3;
      this._drawButton(ctx, btnX, rowY, btnW, btnH, 'SAVE SCORE', alpha, scale,
        canSave ? '#00ffcc' : '#555577');
      if (canSave) _buttons['save'] = { x: btnX, y: rowY, w: btnW, h: btnH };
      rowY += btnH + 10 * scale;
    } else {
      ctx.font = `${valueSize}px 'Press Start 2P', monospace`;
      ctx.textAlign = 'center';
      if (game.saveStatus === 'saving') {
        ctx.fillStyle = '#ffcc00';
      } else if (game.saveStatus === 'saved') {
        ctx.fillStyle = '#00ff44';
      } else {
        ctx.fillStyle = '#ff8844';
      }
      ctx.fillText(game.saveMessage, w / 2, rowY);
      rowY += rowH * 1.5;
    }

    const btnW2 = 200 * scale;
    const btnH2 = 36 * scale;
    const btnX2 = w / 2 - btnW2 / 2;

    this._drawButton(ctx, btnX2, rowY, btnW2, btnH2, 'LEADERBOARD', 0.7, scale);
    _buttons['leaderboard_go'] = { x: btnX2, y: rowY, w: btnW2, h: btnH2 };
    rowY += btnH2 + 10 * scale;

    this._drawButton(ctx, btnX2, rowY, btnW2, btnH2, 'PLAY AGAIN', 0.9, scale);
    _buttons['playAgain'] = { x: btnX2, y: rowY, w: btnW2, h: btnH2 };

    ctx.textAlign = 'left';
  }

  drawLeaderboardScreen(ctx, w, h, scores, loading, playerRank) {
    const scale = this.game.scale;
    _buttons = {};

    ctx.fillStyle = 'rgba(0, 0, 10, 0.9)';
    ctx.fillRect(0, 0, w, h);

    const titleSize = Math.max(10, Math.floor(14 * scale));
    const headerSize = Math.max(5, Math.floor(6 * scale));
    const rowSize = Math.max(5, Math.floor(6 * scale));

    ctx.font = `${titleSize}px 'Press Start 2P', monospace`;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffcc00';
    ctx.fillText('LEADERBOARD', w / 2, h * 0.08);

    if (loading) {
      ctx.fillStyle = '#8080aa';
      ctx.font = `${headerSize}px 'Press Start 2P', monospace`;
      ctx.fillText('Loading...', w / 2, h * 0.4);
      return;
    }

    if (scores.length === 0) {
      ctx.fillStyle = '#8080aa';
      ctx.font = `${headerSize}px 'Press Start 2P', monospace`;
      ctx.fillText('No scores yet!', w / 2, h * 0.4);
    }

    const tableTop = h * 0.13;
    const colRank = w * 0.05;
    const colName = w * 0.18;
    const colScore = w * 0.62;
    const colDate = w * 0.82;
    const rowH = rowSize * 2.5;

    ctx.font = `${headerSize}px 'Press Start 2P', monospace`;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#4444aa';
    ctx.fillText('#', colRank, tableTop);
    ctx.fillText('NAME', colName, tableTop);
    ctx.fillText('SCORE', colScore, tableTop);
    ctx.fillText('DATE', colDate, tableTop);

    ctx.strokeStyle = '#333366';
    ctx.beginPath();
    ctx.moveTo(colRank, tableTop + 4 * scale);
    ctx.lineTo(w * 0.95, tableTop + 4 * scale);
    ctx.stroke();

    const maxRows = Math.floor((h * 0.78) / rowH);
    const displayScores = scores.slice(0, Math.min(scores.length, maxRows));

    ctx.font = `${rowSize}px 'Press Start 2P', monospace`;
    for (let i = 0; i < displayScores.length; i++) {
      const s = displayScores[i];
      const y = tableTop + rowH * (i + 1) + 4 * scale;

      const isPlayer = playerRank && (i + 1) === playerRank;
      if (isPlayer) {
        ctx.fillStyle = 'rgba(0, 255, 204, 0.1)';
        ctx.fillRect(colRank - 4 * scale, y - rowSize, w * 0.9, rowH);
        ctx.fillStyle = '#00ffcc';
      } else if (i < 3) {
        const medals = ['#ffcc00', '#cccccc', '#cc8844'];
        ctx.fillStyle = medals[i];
      } else {
        ctx.fillStyle = '#8080aa';
      }

      ctx.textAlign = 'left';
      ctx.fillText(`${i + 1}`, colRank, y);
      ctx.fillText(s.name || '???', colName, y);
      ctx.fillText(`${s.score}`, colScore, y);

      if (s.timestamp) {
        const d = s.timestamp.toDate ? s.timestamp.toDate() : new Date(s.timestamp);
        const dateStr = `${d.getMonth() + 1}/${d.getDate()}`;
        ctx.fillText(dateStr, colDate, y);
      }
    }

    const btnW = 140 * scale;
    const btnH = 36 * scale;
    const btnX = w / 2 - btnW / 2;
    const btnY = h * 0.92;
    this._drawButton(ctx, btnX, btnY, btnW, btnH, 'BACK', 0.8, scale);
    _buttons['back'] = { x: btnX, y: btnY, w: btnW, h: btnH };

    ctx.textAlign = 'left';
  }

  _drawButton(ctx, x, y, w, h, text, alpha, scale, color) {
    const c = color || '#00ffcc';

    ctx.fillStyle = `rgba(10, 10, 40, ${alpha * 0.8})`;
    ctx.fillRect(x, y, w, h);

    ctx.strokeStyle = c;
    ctx.lineWidth = 2 * scale;
    ctx.globalAlpha = alpha;
    ctx.strokeRect(x, y, w, h);

    const corner = 4 * scale;
    ctx.fillStyle = c;
    ctx.fillRect(x, y, corner, corner);
    ctx.fillRect(x + w - corner, y, corner, corner);
    ctx.fillRect(x, y + h - corner, corner, corner);
    ctx.fillRect(x + w - corner, y + h - corner, corner, corner);

    const fontSize = Math.max(6, Math.floor(8 * scale));
    ctx.font = `${fontSize}px 'Press Start 2P', monospace`;
    ctx.textAlign = 'center';
    ctx.fillStyle = c;
    ctx.fillText(text, x + w / 2, y + h / 2 + fontSize * 0.35);

    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
  }

  handleClick(x, y, game) {
    for (const [name, btn] of Object.entries(_buttons)) {
      if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) {
        this._onButtonClick(name, game);
        return;
      }
    }
  }

  _onButtonClick(name, game) {
    switch (name) {
      case 'play':
        game.audio.init();
        game.audio.ensureResumed();
        game.setState(STATE.PLAYING);
        break;
      case 'leaderboard':
      case 'leaderboard_go':
        game.setState(STATE.LEADERBOARD);
        game.loadLeaderboard();
        break;
      case 'continue':
        game.togglePause();
        break;
      case 'restart':
        game.setState(STATE.MENU);
        game.setState(STATE.PLAYING);
        break;
      case 'quit':
        game.setState(STATE.MENU);
        break;
      case 'save':
        game._saveScore();
        break;
      case 'playAgain':
        game.setState(STATE.MENU);
        game.setState(STATE.PLAYING);
        break;
      case 'back':
        game.setState(STATE.MENU);
        break;
    }
  }
}
