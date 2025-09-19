import { MoveModel } from './MoveModel';

export class SmartAI {
  constructor() {
    this.userBatModel = new MoveModel();
    this.userBowlModel = new MoveModel();
    this.randomness = 0.15;
  }

  chooseBowlingNumber() {
    const pred = this.userBatModel.predict();
    if (Math.random() < this.randomness) return Math.floor(Math.random() * 7);
    return pred.reduce((best, p, b) => (b * p > best.score ? { b, score: b * p } : best), { b: 0, score: -1 }).b;
  }

  chooseBattingNumber() {
    const pred = this.userBowlModel.predict();
    if (Math.random() < this.randomness) return Math.floor(Math.random() * 7);
    return pred.reduce((best, p, r) => (r * (1 - p) > best.score ? { r, score: r * (1 - p) } : best), { r: 0, score: -1 }).r;
  }

  updateUserMove(move, context) {
    if (context === "bat") this.userBatModel.update(move);
    else if (context === "bowl") this.userBowlModel.update(move);
  }
}