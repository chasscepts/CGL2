import { CameraComponent } from "./CameraComponent.js";
import { Component } from "../core/Component.js";
import { Vec3 } from "../math/Vec3.js";

export class FreeCameraControllerComponent extends Component {
  constructor(options) {
    super();

    if (!options.input) {
      throw new Error("FreeCameraControllerComponent requires input.");
    }

    this.camera = options.camera ?? null;
    this.input = options.input;
    this.lookSensitivity = options.lookSensitivity ?? 0.002;
    this.moveSpeed = options.moveSpeed ?? 3;
    this.pitch = options.pitch ?? 0;
    this.sprintMultiplier = options.sprintMultiplier ?? 3;
    this.yaw = options.yaw ?? -Math.PI / 2;
  }

  getCurrentSpeed = () => {
    if (this.input.keyboard.isKeyDown("shift")) {
      return this.moveSpeed * this.sprintMultiplier;
    }

    return this.moveSpeed;
  };

  getForward = () => {
    const x = Math.cos(this.pitch) * Math.cos(this.yaw);
    const y = Math.sin(this.pitch);
    const z = Math.cos(this.pitch) * Math.sin(this.yaw);

    return Vec3.normalize([x, y, z]);
  };

  getRight = () => {
    return Vec3.normalize(
      Vec3.cross(this.getForward(), [0, 1, 0]),
    );
  };

  handlePointerLock = () => {
    if (this.input.mouse.wasButtonPressed(0)) {
      this.input.mouse.requestPointerLock();
    }
  };

  onAttach = (gameObject) => {
    this.gameObject = gameObject;

    if (!this.camera) {
      this.camera = gameObject.getComponent(CameraComponent);
    }

    if (!this.camera) {
      throw new Error("FreeCameraControllerComponent requires a CameraComponent.");
    }

    this.updateCameraVectors();
  };

  update = (deltaTime) => {
    this.handlePointerLock();
    this.updateLook();
    this.updateMovement(deltaTime);
    this.updateCameraVectors();
  };

  updateCameraVectors = () => {
    const forward = this.getForward();
    const position = this.gameObject.transform.getWorldPosition();

    this.camera.setTarget(
      Vec3.add(position, forward),
    );

    this.camera.up = [0, 1, 0];
  };

  updateLook = () => {
    if (!this.input.mouse.isPointerLocked) {
      return;
    }

    const maxPitch = Math.PI / 2 - 0.05;
    const minPitch = -Math.PI / 2 + 0.05;

    this.yaw += this.input.mouse.deltaX * this.lookSensitivity;
    this.pitch -= this.input.mouse.deltaY * this.lookSensitivity;

    this.pitch = Math.max(
      minPitch,
      Math.min(maxPitch, this.pitch),
    );
  };

  updateMovement = (deltaTime) => {
    const forward = this.getForward();
    const right = this.getRight();
    const speed = this.getCurrentSpeed() * deltaTime;

    let movement = [0, 0, 0];

    if (this.input.keyboard.isKeyDown("w")) {
      movement = Vec3.add(movement, Vec3.scale(forward, speed));
    }

    if (this.input.keyboard.isKeyDown("s")) {
      movement = Vec3.add(movement, Vec3.scale(forward, -speed));
    }

    if (this.input.keyboard.isKeyDown("d")) {
      movement = Vec3.add(movement, Vec3.scale(right, speed));
    }

    if (this.input.keyboard.isKeyDown("a")) {
      movement = Vec3.add(movement, Vec3.scale(right, -speed));
    }

    if (this.input.keyboard.isKeyDown("e")) {
      movement = Vec3.add(movement, Vec3.scale([0, 1, 0], speed));
    }

    if (this.input.keyboard.isKeyDown("q")) {
      movement = Vec3.add(movement, Vec3.scale([0, 1, 0], -speed));
    }

    this.gameObject.transform.setPositionArray(
      Vec3.add(this.gameObject.transform.position, movement),
    );
  };
}