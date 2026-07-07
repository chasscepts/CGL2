import { Component } from "../core/Component.js";

export class DirectionalLight extends Component {
  constructor(options = {}) {
    super();

    this.ambientStrength = options.ambientStrength ?? 0.25;
    this.color = options.color ?? [1, 1, 1];
    this.direction = options.direction ?? [-0.5, -1, -0.5];
    this.intensity = options.intensity ?? 1;
  }

  getLightData = () => {
    return {
      ambientStrength: this.ambientStrength,
      color: this.color,
      direction: this.direction,
      intensity: this.intensity,
    };
  };
}