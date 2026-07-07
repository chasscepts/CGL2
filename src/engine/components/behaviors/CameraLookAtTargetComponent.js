import { CameraComponent } from "../CameraComponent.js";
import { Component } from "../../core/Component.js";
import { UpdatePhase } from "../../core/UpdatePhase.js";

export class CameraLookAtTargetComponent extends Component {
  constructor(options = {}) {
    super();

    if (!options.target) {
      throw new Error("CameraLookAtTargetComponent requires target.");
    }

    this.camera = null;
    this.target = options.target;
    this.updatePhase = UpdatePhase.late;
  }

  onAttach = (gameObject) => {
    this.gameObject = gameObject;
    this.camera = gameObject.getComponent(CameraComponent);

    if (!this.camera) {
      throw new Error("CameraLookAtTargetComponent requires a CameraComponent.");
    }
  };

  update = () => {
    this.camera.lookAt(
      this.target.transform.getWorldPosition(),
    );
  };
}
