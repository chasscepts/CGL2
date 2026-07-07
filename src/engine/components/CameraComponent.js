import { Component } from "../core/Component.js";
import { Mat4 } from "../math/Mat4.js";
import { Vec3 } from "../math/Vec3.js";
import { Frustum } from "../math/Frustum.js";

export class CameraComponent extends Component {
  constructor(options = {}) {
    super();

    this.aspect = options.aspect ?? 1;
    this.far = options.far ?? 100;
    this.fov = options.fov ?? Math.PI / 3;
    this.near = options.near ?? 0.1;
    this.target = options.target ?? null;
    this.up = options.up ?? [0, 1, 0];
  }

  getForward = () => {
    if (!this.target) {
      return [0, 0, -1];
    }

    return Vec3.normalize(
      Vec3.subtract(this.target, this.getPosition()),
    );
  };

  getFrustum = () => {
    return Frustum.fromMatrix(this.getViewProjectionMatrix());
  };

  getPosition = () => {
    return this.gameObject.transform.getWorldPosition();
  };

  getProjectionMatrix = () => {
    return Mat4.perspective(
      this.fov,
      this.aspect,
      this.near,
      this.far,
    );
  };

  getViewMatrix = () => {
    const position = this.getPosition();
    const target = this.target ?? Vec3.add(position, this.getForward());

    return Mat4.lookAt(
      position,
      target,
      this.up,
    );
  };

  getViewProjectionMatrix = () => {
    return Mat4.multiply(
      this.getProjectionMatrix(),
      this.getViewMatrix(),
    );
  };

  lookAt = (target) => {
    this.setTarget(target);
  };

  setAspect = (aspect) => {
    this.aspect = aspect;
  };

  setTarget = (target) => {
    this.target = target;
  };
}