import { Component } from "../../core/Component.js";

export class OrbitComponent extends Component {
  constructor(options = {}) {
    super();

    this.center = options.center ?? [0, 0, 0];
    this.height = options.height ?? 0;
    this.radius = options.radius ?? 1;
    this.speed = options.speed ?? 1;
    this.time = options.time ?? 0;
  }

  update = (deltaTime) => {
    this.time += deltaTime * this.speed;

    this.gameObject.transform.setPosition(
      this.center[0] + Math.sin(this.time) * this.radius,
      this.center[1] + this.height,
      this.center[2] + Math.cos(this.time) * this.radius,
    );
  };
}
