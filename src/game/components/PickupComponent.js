import { Component } from "../../engine/core/Component.js";

export class PickupComponent extends Component {
  constructor(options = {}) {
    super();

    this.kind = options.kind ?? "coin";
    this.value = options.value ?? 1;
  }

  collect = () => {
    console.log(`Collected ${this.kind}: ${this.value}`);

    this.gameObject.destroy();
  };
}
