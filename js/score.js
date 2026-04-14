// ============================================================
// SPACE DODGE — Score Manager
// Local Storage ONLY (No Firebase)
// ============================================================

const LOCAL_STORAGE_KEY = 'spacedodge_scores';
const MAX_LOCAL_SCORES = 100;

class ScoreManager {
  constructor() {}

  async saveScore(scoreData) {
    scoreData.name = this._sanitizeName(scoreData.name);
    if (!scoreData.name) {
      return { saved: false, message: 'Invalid name' };
    }

    if (typeof scoreData.score !== 'number' || scoreData.score <= 0 || scoreData.score > 9999999) {
      return { saved: false, message: 'Invalid score' };
    }

    this._saveToLocal(scoreData);
    return { saved: true, rank: this._getLocalRank(scoreData.score), message: 'Saved successfully' };
  }

  async getTopScores() {
    return this.getLocalScores();
  }

  _saveToLocal(scoreData) {
    try {
      const local = this.getLocalScores();
      local.push({
        name: scoreData.name,
        score: scoreData.score,
        distance: scoreData.distance,
        timestamp: new Date().toISOString(),
        breakdown: scoreData.breakdown,
      });
      local.sort((a, b) => b.score - a.score);
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(local.slice(0, MAX_LOCAL_SCORES)));
    } catch (e) {
      console.warn('localStorage save failed:', e);
    }
  }

  getLocalScores() {
    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  _getLocalRank(score) {
    const local = this.getLocalScores();
    let rank = 1;
    for (const s of local) {
      if (s.score > score) rank++;
    }
    return rank;
  }

  _sanitizeName(name) {
    if (typeof name !== 'string') return '';
    return name.replace(/[^a-zA-Z0-9 ]/g, '').trim().substring(0, 15);
  }
}
