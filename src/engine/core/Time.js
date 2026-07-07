export class Time {
  constructor() {
    this.deltaTime = 0;
    this.elapsedTime = 0;
    this.lastTimestamp = 0;
  }

  reset = () => {
    this.deltaTime = 0;
    this.lastTimestamp = 0;
  };

  update = (timestamp) => {
    if (this.lastTimestamp === 0) {
      this.lastTimestamp = timestamp;
    }

    this.deltaTime = (timestamp - this.lastTimestamp) / 1000;
    this.elapsedTime += this.deltaTime;
    this.lastTimestamp = timestamp;

    return this.deltaTime;
  };
}
