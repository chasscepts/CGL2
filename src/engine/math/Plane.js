export class Plane {
  constructor(normal = [0, 1, 0], distance = 0) {
    this.distance = distance;
    this.normal = normal;
  }

  distanceToPoint = (point) => {
    return (
      this.normal[0] * point[0] +
      this.normal[1] * point[1] +
      this.normal[2] * point[2] +
      this.distance
    );
  };

  normalize = () => {
    const length = Math.hypot(
      this.normal[0],
      this.normal[1],
      this.normal[2],
    );

    if (length === 0) {
      return;
    }

    this.normal[0] /= length;
    this.normal[1] /= length;
    this.normal[2] /= length;
    this.distance /= length;
  };
}
