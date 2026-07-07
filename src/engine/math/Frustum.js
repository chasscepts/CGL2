import { Plane } from "./Plane.js";

/** @import { BoundingSphere } from './BoundingSphere.js' */

export class Frustum {
  constructor() {
    /** @type {Plane[]} */
    this.planes = [];
  }

  static fromMatrix = (matrix) => {
    const frustum = new Frustum();
  
    frustum.planes = [
      new Plane(
        [
          matrix[3] + matrix[0],
          matrix[7] + matrix[4],
          matrix[11] + matrix[8],
        ],
        matrix[15] + matrix[12],
      ),
      new Plane(
        [
          matrix[3] - matrix[0],
          matrix[7] - matrix[4],
          matrix[11] - matrix[8],
        ],
        matrix[15] - matrix[12],
      ),
      new Plane(
        [
          matrix[3] + matrix[1],
          matrix[7] + matrix[5],
          matrix[11] + matrix[9],
        ],
        matrix[15] + matrix[13],
      ),
      new Plane(
        [
          matrix[3] - matrix[1],
          matrix[7] - matrix[5],
          matrix[11] - matrix[9],
        ],
        matrix[15] - matrix[13],
      ),
      new Plane(
        [
          matrix[3] + matrix[2],
          matrix[7] + matrix[6],
          matrix[11] + matrix[10],
        ],
        matrix[15] + matrix[14],
      ),
      new Plane(
        [
          matrix[3] - matrix[2],
          matrix[7] - matrix[6],
          matrix[11] - matrix[10],
        ],
        matrix[15] - matrix[14],
      ),
    ];
  
    frustum.planes.forEach((plane) => {
      plane.normalize();
    });
  
    return frustum;
  };

  /**
   * @param {BoundingSphere} sphere 
   * @returns {boolean}
   */
  intersectsSphere = (sphere) => {
    return this.planes.every((plane) => {
      return plane.distanceToPoint(sphere.center) >= -sphere.radius;
    });
  };
}
