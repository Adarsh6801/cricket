export class SPSModel {
  constructor() {
    this.history = [];
    this.patterns = {};
    this.patternLength = 3;
  }

  update(move) {
    this.history.push(move);
    if (this.history.length > 20) {
      this.history.shift();
    }
  }

  predict() {
    if (this.history.length < this.patternLength) {
      return Math.floor(Math.random() * 3);
    }

    const recent = this.history.slice(-this.patternLength);
    const patternKey = recent.join('');

    const predictions = [0, 0, 0];
    for (let i = 0; i <= this.history.length - this.patternLength - 1; i++) {
      const sequence = this.history.slice(i, i + this.patternLength).join('');
      if (sequence === patternKey && i + this.patternLength < this.history.length) {
        predictions[this.history[i + this.patternLength]]++;
      }
    }

    const maxIndex = predictions.indexOf(Math.max(...predictions));
    if (predictions[maxIndex] > 0) {
      return (maxIndex + 1) % 3;
    }

    const freq = [0, 0, 0];
    this.history.forEach(move => freq[move]++);
    const mostFrequent = freq.indexOf(Math.max(...freq));
    return (mostFrequent + 1) % 3;
  }
}