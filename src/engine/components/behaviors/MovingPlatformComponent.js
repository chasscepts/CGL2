import { Component } from "../../core/Component.js";
import { Vec3 } from "../../math/Vec3.js";
import { UpdatePhase } from "../../core/UpdatePhase.js";

/** @import { GameObject } from '../../core/GameObject.js' */

export class MovingPlatformComponent extends Component {
  constructor(options = {}) {
    super();

    this.axis = options.axis ?? [1, 0, 0];
    this.distance = options.distance ?? 2;
    this.origin = null;
    this.previousWorldPosition = null;
    this.speed = options.speed ?? 1;
    this.time = 0;
    this.updatePhase = UpdatePhase.early;
    this.updatePriority = -100;
  }

  fixedUpdate = (fixedDeltaTime) => {
    this.previousWorldPosition = this.gameObject.transform.getWorldPosition();
    this.time += fixedDeltaTime;
  
    const offset = Math.sin(this.time * this.speed) * this.distance;
    const movement = Vec3.scale(
      Vec3.normalize(this.axis),
      offset,
    );
  
    this.gameObject.transform.setPosition(
      this.origin[0] + movement[0],
      this.origin[1] + movement[1],
      this.origin[2] + movement[2],
    );
  };

  getDelta = () => {
    if (!this.previousWorldPosition) {
      return [0, 0, 0];
    }

    const currentWorldPosition = this.gameObject.transform.getWorldPosition();

    return Vec3.subtract(
      currentWorldPosition,
      this.previousWorldPosition,
    );
  };

  getVelocity = (deltaTime) => {
    if (deltaTime <= 0) {
      return [0, 0, 0];
    }
  
    return Vec3.scale(
      this.getDelta(),
      1 / deltaTime,
    );
  };

  /**
   * @param {GameObject} gameObject 
   */
  onAttach = (gameObject) => {
    this.gameObject = gameObject;
    this.origin = [...gameObject.transform.position];
    this.previousWorldPosition = gameObject.transform.getWorldPosition();
  };
}
