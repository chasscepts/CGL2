export class CameraController {
  constructor(options) {
    if (!options.camera) {
      throw new Error("CameraController requires a camera.");
    }

    if (!options.input) {
      throw new Error("CameraController requires input.");
    }

    this.camera = options.camera;
    this.enabled = options.enabled ?? true;
    this.input = options.input;
  }

  update = (deltaTime) => {
    throw new Error("CameraController.update must be implemented by a subclass.");
  };

  toggleEnabled = () => {
    this.enabled = !this.enabled;
  };
}