export class Camera {
  constructor() {
    this.position = [0, 0, 3];
    this.target = [0, 0, 0];
    this.up = [0, 1, 0];
  }

  getProjectionMatrix = () => {
    throw new Error("Camera.getProjectionMatrix must be implemented by a subclass.");
  };

  getViewMatrix = () => {
    throw new Error("Camera.getViewMatrix must be implemented by a subclass.");
  };
}
