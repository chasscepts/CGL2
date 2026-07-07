import { Component } from "../../core/Component.js";
import { PointLight } from "../PointLight.js";

export class LightFlickerComponent extends Component {
  constructor(options = {}) {
    super();

    this.baseIntensity = options.baseIntensity ?? 1.5;
    this.flickerAmount = options.flickerAmount ?? 0.5;
    this.frequency = options.frequency ?? 8.0;
    this.light = null;
    this.time = options.time ?? Math.random() * 10;
  }

  onAttach = (gameObject) => {
    this.gameObject = gameObject;
    this.light = gameObject.getComponent(PointLight);

    if (!this.light) {
      throw new Error("LightFlickerComponent requires a PointLight on the same GameObject.");
    }
  };

  update = (deltaTime) => {
    this.time += deltaTime;

    const waveA = Math.sin(this.time * this.frequency);
    const waveB = Math.sin(this.time * this.frequency * 2.17);
    const flicker = (waveA * 0.7 + waveB * 0.3) * this.flickerAmount;

    this.light.intensity = Math.max(
      0,
      this.baseIntensity + flicker,
    );
  };
}
