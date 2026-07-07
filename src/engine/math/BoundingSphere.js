export class BoundingSphere {
  constructor(center = [0, 0, 0], radius = 1) {
    this.center = center;
    this.radius = radius;
  }

  clone = () => {
    return new BoundingSphere(
      [...this.center],
      this.radius,
    );
  };

  intersectsSphere = (sphere) => {
    const dx = this.center[0] - sphere.center[0];
    const dy = this.center[1] - sphere.center[1];
    const dz = this.center[2] - sphere.center[2];
    const radiusSum = this.radius + sphere.radius;
    const distanceSquared = dx * dx + dy * dy + dz * dz;

    return distanceSquared <= radiusSum * radiusSum;
  };
}
