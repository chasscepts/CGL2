import { Component } from "../../../engine/core/Component.js";

export class LogOnDestroyComponent extends Component {
  constructor(options = {}) {
    super();

    this.message = options.message ?? "GameObject destroyed";
  }

  onDestroy = () => {
    console.log(this.message);
  };
}