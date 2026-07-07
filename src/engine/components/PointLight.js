import { Component } from "../core/Component.js";

export class PointLight extends Component {
  constructor(options = {}) {
    super();

    this.color = options.color ?? [1, 1, 1];
    this.constant = options.constant ?? 1.0;
    this.intensity = options.intensity ?? 1.0;
    this.linear = options.linear ?? 0.09;
    this.quadratic = options.quadratic ?? 0.032;
  }

  getLightData = () => {
    return {
      color: this.color,
      constant: this.constant,
      intensity: this.intensity,
      linear: this.linear,
      position: this.gameObject.transform.position,
      quadratic: this.quadratic,
    };
  };
}