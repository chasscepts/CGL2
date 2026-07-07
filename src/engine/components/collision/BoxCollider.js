import { BoundingBox } from "../../math/BoundingBox.js";
import { SphereCollider } from "./SphereCollider.js";
import { ColliderComponent } from "./ColliderComponent.js";
import { CollisionContact } from "../../collision/CollisionContact.js";
import { Vec3 } from "../../math/Vec3.js";

export class BoxCollider extends ColliderComponent {
  constructor(options = {}) {
    super(options);

    this.max = options.max ?? [0.5, 0.5, 0.5];
    this.min = options.min ?? [-0.5, -0.5, -0.5];
  }

  getBoxContact = (other) => {
    const a = this.getBounds();
    const b = other.getBounds();
  
    if (!a.intersectsBox(b)) {
      return null;
    }
  
    const overlapX = Math.min(a.max[0], b.max[0]) - Math.max(a.min[0], b.min[0]);
    const overlapY = Math.min(a.max[1], b.max[1]) - Math.max(a.min[1], b.min[1]);
    const overlapZ = Math.min(a.max[2], b.max[2]) - Math.max(a.min[2], b.min[2]);
  
    if (overlapX <= overlapY && overlapX <= overlapZ) {
      return new CollisionContact({
        normal: [
          a.getCenter()[0] < b.getCenter()[0] ? 1 : -1,
          0,
          0,
        ],
        penetration: overlapX,
      });
    }
  
    if (overlapY <= overlapX && overlapY <= overlapZ) {
      return new CollisionContact({
        normal: [
          0,
          a.getCenter()[1] < b.getCenter()[1] ? 1 : -1,
          0,
        ],
        penetration: overlapY,
      });
    }
  
    return new CollisionContact({
      normal: [
        0,
        0,
        a.getCenter()[2] < b.getCenter()[2] ? 1 : -1,
      ],
      penetration: overlapZ,
    });
  };

  getBounds = () => {
    return new BoundingBox(
      this.min,
      this.max,
    ).transform(
      this.gameObject.transform.getWorldMatrix(),
    );
  };

  getBroadPhaseBounds = () => {
    return this.getBounds();
  };

  getContact = (other) => {
    if (other instanceof BoxCollider) {
      return this.getBoxContact(other);
    }
  
    if (other instanceof SphereCollider) {
      return this.getSphereContact(other);
    }
  
    return null;
  };

  getSphereContact = (sphereCollider) => {
    const box = this.getBounds();
    const sphere = sphereCollider.getBounds();
  
    const closestPoint = [
      Math.max(box.min[0], Math.min(sphere.center[0], box.max[0])),
      Math.max(box.min[1], Math.min(sphere.center[1], box.max[1])),
      Math.max(box.min[2], Math.min(sphere.center[2], box.max[2])),
    ];
  
    const difference = Vec3.subtract(sphere.center, closestPoint);
    const distance = Vec3.length(difference);
  
    if (distance >= sphere.radius) {
      return null;
    }
  
    if (distance === 0) {
      return this.getSphereInsideBoxContact(box, sphere);
    }
  
    return new CollisionContact({
      normal: Vec3.scale(difference, 1 / distance),
      penetration: sphere.radius - distance,
    });
  };

  getSphereInsideBoxContact = (box, sphere) => {
    const distances = [
      {
        normal: [-1, 0, 0],
        penetration: sphere.center[0] - box.min[0] + sphere.radius,
      },
      {
        normal: [1, 0, 0],
        penetration: box.max[0] - sphere.center[0] + sphere.radius,
      },
      {
        normal: [0, -1, 0],
        penetration: sphere.center[1] - box.min[1] + sphere.radius,
      },
      {
        normal: [0, 1, 0],
        penetration: box.max[1] - sphere.center[1] + sphere.radius,
      },
      {
        normal: [0, 0, -1],
        penetration: sphere.center[2] - box.min[2] + sphere.radius,
      },
      {
        normal: [0, 0, 1],
        penetration: box.max[2] - sphere.center[2] + sphere.radius,
      },
    ];
  
    return distances.reduce((best, item) => {
      if (item.penetration < best.penetration) {
        return item;
      }
  
      return best;
    });
  };

  intersects = (other) => {
    if (other instanceof BoxCollider) {
      return this.getBounds().intersectsBox(other.getBounds());
    }

    if (other instanceof SphereCollider) {
      return this.getBounds().intersectsSphere(other.getBounds());
    }

    return false;
  };
}
