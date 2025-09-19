export class MoveModel {
  constructor() {
    this.history = [];
    this.transition = Array.from({ length: 7 }, () => Array(7).fill(0));
  }

  update(move) {
    if (this.history.length > 0) {
      const prev = this.history[this.history.length - 1];
      this.transition[prev][move] += 1;
    }
    this.history.push(move);
  }

  getWeightedFreq(alpha = 0.9) {
    const probs = Array(7).fill(0);
    if (!this.history.length) return probs.map(() => 1 / 7);
    let weight = 1, total = 0;
    for (let i = this.history.length - 1; i >= 0; i--) {
      probs[this.history[i]] += weight;
      total += weight;
      weight *= alpha;
    }
    return probs.map(p => p / total);
  }

  getMarkovProb() {
    if (!this.history.length) return Array(7).fill(1 / 7);
    const last = this.history[this.history.length - 1];
    const row = this.transition[last];
    const sum = row.reduce((a, b) => a + b, 0);
    return sum ? row.map(v => v / sum) : Array(7).fill(1 / 7);
  }

  predict() {
    const freq = this.getWeightedFreq();
    const markov = this.getMarkovProb();
    const wM = this.history.length >= 3 ? 0.6 : 0.45;
    const wF = 0.35, wU = 1 - wM - wF;
    return freq.map((_, i) => wM * markov[i] + wF * freq[i] + wU / 7);
  }
}