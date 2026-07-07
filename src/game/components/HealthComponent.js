import { Component } from "../../engine/core/Component.js";

export class HealthComponent extends Component {
  constructor(options = {}) {
    super();

    this.current = options.current ?? options.max ?? 100;
    this.max = options.max ?? 100;
  }

  damage = (amount) => {
    this.current = Math.max(0, this.current - amount);

    if (this.current === 0) {
      this.gameObject.destroy();
    }
  };

  heal = (amount) => {
    this.current = Math.min(this.max, this.current + amount);
  };
}
