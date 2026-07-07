import { CameraComponent } from "./CameraComponent.js";
import { Component } from "../core/Component.js";

export class OrbitCameraControllerComponent extends Component {
  constructor(options) {
    super();

    if (!options.input) {
      throw new Error("OrbitCameraControllerComponent requires input.");
    }

    this.camera = options.camera ?? null;
    this.input = options.input;
    this.maxPitch = Math.PI / 2 - 0.05;
    this.maxRadius = options.maxRadius ?? 10;
    this.minPitch = -Math.PI / 2 + 0.05;
    this.minRadius = options.minRadius ?? 1.5;
    this.mouseSensitivity = options.mouseSensitivity ?? 0.005;
    this.orbitSpeed = options.orbitSpeed ?? 1.5;
    this.pitch = options.pitch ?? 0.35;
    this.radius = options.radius ?? 3.5;
    this.target = options.target ?? [0, 0, 0];
    this.yaw = options.yaw ?? 0;
    this.zoomSensitivity = options.zoomSensitivity ?? 0.002;
  }

  clampValues = () => {
    this.pitch = Math.max(
      this.minPitch,
      Math.min(this.maxPitch, this.pitch),
    );

    this.radius = Math.max(
      this.minRadius,
      Math.min(this.maxRadius, this.radius),
    );
  };

  onAttach = (gameObject) => {
    this.gameObject = gameObject;

    if (!this.camera) {
      this.camera = gameObject.getComponent(CameraComponent);
    }

    if (!this.camera) {
      throw new Error("OrbitCameraControllerComponent requires a CameraComponent.");
    }

    this.updateCameraPosition();
  };

  reset = () => {
    this.pitch = 0.35;
    this.radius = 3.5;
    this.yaw = 0;

    this.updateCameraPosition();
  };

  update = (deltaTime) => {
    this.updateKeyboard(deltaTime);
    this.updateMouse();
    this.clampValues();
    this.updateCameraPosition();
  };

  updateCameraPosition = () => {
    const x = Math.cos(this.pitch) * Math.sin(this.yaw) * this.radius;
    const y = Math.sin(this.pitch) * this.radius;
    const z = Math.cos(this.pitch) * Math.cos(this.yaw) * this.radius;

    this.gameObject.transform.setPosition(
      this.target[0] + x,
      this.target[1] + y,
      this.target[2] + z,
    );

    this.camera.lookAt(this.target);
  };

  updateKeyboard = (deltaTime) => {
    if (this.input.keyboard.isKeyDown("arrowleft")) {
      this.yaw -= this.orbitSpeed * deltaTime;
    }

    if (this.input.keyboard.isKeyDown("arrowright")) {
      this.yaw += this.orbitSpeed * deltaTime;
    }

    if (this.input.keyboard.isKeyDown("arrowup")) {
      this.pitch += this.orbitSpeed * deltaTime;
    }

    if (this.input.keyboard.isKeyDown("arrowdown")) {
      this.pitch -= this.orbitSpeed * deltaTime;
    }

    if (this.input.keyboard.wasKeyPressed("r")) {
      this.reset();
    }
  };

  updateMouse = () => {
    if (this.input.mouse.isButtonDown(0)) {
      this.yaw -= this.input.mouse.deltaX * this.mouseSensitivity;
      this.pitch -= this.input.mouse.deltaY * this.mouseSensitivity;
    }

    this.radius += this.input.mouse.wheelDelta * this.zoomSensitivity;
  };
}