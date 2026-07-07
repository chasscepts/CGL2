import { Component } from "../../core/Component.js";

export class OscillateComponent extends Component {
  constructor(options = {}) {
    super();

    this.amplitude = options.amplitude ?? [0, 1, 0];
    this.basePosition = options.basePosition ?? null;
    this.frequency = options.frequency ?? 1;
    this.time = options.time ?? 0;
  }

  start = () => {
    if (this.basePosition) {
      return;
    }

    this.basePosition = [...this.gameObject.transform.position];
  };

  update = (deltaTime) => {
    this.time += deltaTime;

    const offset = Math.sin(this.time * this.frequency) ;

    this.gameObject.transform.setPosition(
      this.basePosition[0] + this.amplitude[0] * offset,
      this.basePosition[1] + this.amplitude[1] * offset,
      this.basePosition[2] + this.amplitude[2] * offset,
    );
  };
}
