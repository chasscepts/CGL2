import { CameraComponent } from "./CameraComponent.js";
import { Component } from "../core/Component.js";
import { Vec3 } from "../math/Vec3.js";

export class FollowCameraControllerComponent extends Component {
  constructor(options) {
    super();

    if (!options.target) {
      throw new Error("FollowCameraControllerComponent requires a target.");
    }

    this.camera = options.camera ?? null;
    this.offset = options.offset ?? [0, 2, 5];
    this.target = options.target;
  }

  onAttach = (gameObject) => {
    this.gameObject = gameObject;

    if (!this.camera) {
      this.camera = gameObject.getComponent(CameraComponent);
    }

    if (!this.camera) {
      throw new Error("FollowCameraControllerComponent requires a CameraComponent.");
    }
  };

  update = () => {
    const targetPosition = this.target.transform.getWorldPosition();
    const cameraPosition = Vec3.add(targetPosition, this.offset);

    this.gameObject.transform.setPositionArray(cameraPosition);
    this.camera.lookAt(targetPosition);
  };
}