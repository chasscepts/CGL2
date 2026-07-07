import { Component } from "../../../engine/core/Component.js";

export class DestroyAfterTimeComponent extends Component {
  constructor(options = {}) {
    super();

    this.onDestroyed = options.onDestroyed ?? null;
    this.remaining = options.duration ?? 1.0;
  }

  update = (deltaTime) => {
    this.remaining -= deltaTime;

    if (this.remaining > 0) {
      return;
    }

    this.gameObject.destroy();

    if (typeof this.onDestroyed === "function") {
      this.onDestroyed();
    }
  };
}