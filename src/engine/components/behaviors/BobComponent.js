import { OscillateComponent } from "./OscillateComponent.js";

export class BobComponent extends OscillateComponent {
  constructor(options = {}) {
    super({
      amplitude: [0, options.amount ?? 0.25, 0],
      frequency: options.frequency ?? 2.0,
    });
  }
}
