import { BoundingSphere } from "../../math/BoundingSphere.js";
import { ColliderComponent } from "./ColliderComponent.js";
import { CollisionContact } from "../../collision/CollisionContact.js";
import { Vec3 } from "../../math/Vec3.js";
import { BoundingBox } from "../../math/BoundingBox.js";

export class SphereCollider extends ColliderComponent {
  constructor(options = {}) {
    super(options);

    this.center = options.center ?? [0, 0, 0];
    this.radius = options.radius ?? 1;
  }

  getBounds = () => {
    const worldMatrix = this.gameObject.transform.getWorldMatrix();
    const worldCenter = [
      worldMatrix[0] * this.center[0] +
        worldMatrix[4] * this.center[1] +
        worldMatrix[8] * this.center[2] +
        worldMatrix[12],
      worldMatrix[1] * this.center[0] +
        worldMatrix[5] * this.center[1] +
        worldMatrix[9] * this.center[2] +
        worldMatrix[13],
      worldMatrix[2] * this.center[0] +
        worldMatrix[6] * this.center[1] +
        worldMatrix[10] * this.center[2] +
        worldMatrix[14],
    ];

    return new BoundingSphere(
      worldCenter,
      this.radius * this.getMaxWorldScale(worldMatrix),
    );
  };

  getBroadPhaseBounds = () => {
    const bounds = this.getBounds();
  
    return new BoundingBox(
      [
        bounds.center[0] - bounds.radius,
        bounds.center[1] - bounds.radius,
        bounds.center[2] - bounds.radius,
      ],
      [
        bounds.center[0] + bounds.radius,
        bounds.center[1] + bounds.radius,
        bounds.center[2] + bounds.radius,
      ],
    );
  };

  /**
   * @param {ColliderComponent} other 
   * @returns {CollisionContact}
   */
  getContact = (other) => {
    if (other instanceof SphereCollider) {
      return this.getSphereContact(other);
    }
  
    return other.getContact(this)?.flipped() ?? null;
  };

  getMaxWorldScale = (worldMatrix) => {
    const scaleX = Math.hypot(
      worldMatrix[0],
      worldMatrix[1],
      worldMatrix[2],
    );

    const scaleY = Math.hypot(
      worldMatrix[4],
      worldMatrix[5],
      worldMatrix[6],
    );

    const scaleZ = Math.hypot(
      worldMatrix[8],
      worldMatrix[9],
      worldMatrix[10],
    );

    return Math.max(scaleX, scaleY, scaleZ);
  };

  /**
   * @param {SphereCollider} other
   * @returns {CollisionContact}
   */
  getSphereContact = (other) => {
    const a = this.getBounds();
    const b = other.getBounds();
    const difference = Vec3.subtract(b.center, a.center);
    const distance = Vec3.length(difference);
    const radiusSum = a.radius + b.radius;
  
    if (distance >= radiusSum) {
      return null;
    }
  
    if (distance === 0) {
      return new CollisionContact({
        normal: [1, 0, 0],
        penetration: radiusSum,
      });
    }
  
    return new CollisionContact({
      normal: Vec3.scale(difference, 1 / distance),
      penetration: radiusSum - distance,
    });
  };

  intersects = (other) => {
    if (other instanceof SphereCollider) {
      return this.getBounds().intersectsSphere(other.getBounds());
    }

    return other.intersects(this);
  };
}
