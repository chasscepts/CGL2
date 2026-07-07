import { Camera } from "./Camera.js";
import { Mat4 } from "../math/Mat4.js";

export class PerspectiveCamera extends Camera {
  constructor(options = {}) {
    super();

    this.aspect = options.aspect ?? 1;
    this.far = options.far ?? 100;
    this.fov = options.fov ?? Math.PI / 3;
    this.near = options.near ?? 0.1;
  }

  getProjectionMatrix = () => {
    return Mat4.perspective(
      this.fov,
      this.aspect,
      this.near,
      this.far,
    );
  };

  getViewMatrix = () => {
    return Mat4.lookAt(
      this.position,
      this.target,
      this.up,
    );
  };

  setAspect = (aspect) => {
    this.aspect = aspect;
  };
}
