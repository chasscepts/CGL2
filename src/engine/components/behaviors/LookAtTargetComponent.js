import { Component } from "../../core/Component.js";

export class LookAtTargetComponent extends Component {
  constructor(options = {}) {
    super();

    if (!options.target) {
      throw new Error("LookAtTargetComponent requires target.");
    }

    this.target = options.target;
  }

  update = () => {
    // We will implement real transform look rotation later.
  };
}
