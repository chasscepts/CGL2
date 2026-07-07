import { Component } from "../../core/Component.js";

export class RotateComponent extends Component {
  constructor(options = {}) {
    super();

    this.speed = options.speed ?? [0, 1, 0];
  }

  update = (deltaTime) => {
    this.gameObject.transform.rotate(
      this.speed[0] * deltaTime,
      this.speed[1] * deltaTime,
      this.speed[2] * deltaTime,
    );
  };
}
