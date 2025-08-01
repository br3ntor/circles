export class Timer {
  running: boolean;
  startTime: number;
  endTime: number;
  duration: number;
  pausedTime: number;

  constructor() {
    this.running = false;
    this.startTime = 0;
    this.endTime = 0;
    this.duration = 0;
    this.pausedTime = 0;
  }
  start() {
    if (this.running) {
      // throw new Error("Already started");
    }
    this.running = true;
    this.startTime = Date.now();
  }
  stop() {
    if (!this.running) {
      // throw new Error("Not started");
    }
    this.running = false;
    this.endTime = Date.now();
    const seconds = (this.endTime - this.startTime) / 1000;
    this.duration += seconds;
  }
  pause() {
    if (this.running) {
      this.running = false;
      this.duration += (Date.now() - this.startTime) / 1000;
    }
  }
  resume() {
    if (!this.running) {
      this.running = true;
      this.startTime = Date.now();
    }
  }
  reset() {
    this.startTime = 0;
    this.endTime = 0;
    this.running = false;
    this.duration = 0;
  }
  getElapsedTime() {
    let elapsed = this.duration;
    if (this.running) {
      elapsed += (Date.now() - this.startTime) / 1000;
    }
    return elapsed;
  }
}
