export class BoundingBox {
  constructor(min = [0, 0, 0], max = [0, 0, 0]) {
    this.max = max;
    this.min = min;
  }

  clone = () => {
    return new BoundingBox(
      [...this.min],
      [...this.max],
    );
  };

  getCenter = () => {
    return [
      (this.min[0] + this.max[0]) * 0.5,
      (this.min[1] + this.max[1]) * 0.5,
      (this.min[2] + this.max[2]) * 0.5,
    ];
  };

  getCorners = () => {
    return [
      [this.min[0], this.min[1], this.min[2]],
      [this.max[0], this.min[1], this.min[2]],
      [this.max[0], this.max[1], this.min[2]],
      [this.min[0], this.max[1], this.min[2]],
      [this.min[0], this.min[1], this.max[2]],
      [this.max[0], this.min[1], this.max[2]],
      [this.max[0], this.max[1], this.max[2]],
      [this.min[0], this.max[1], this.max[2]],
    ];
  };

  getSize = () => {
    return [
      this.max[0] - this.min[0],
      this.max[1] - this.min[1],
      this.max[2] - this.min[2],
    ];
  };

  intersectsBox = (box) => {
    return (
      this.min[0] <= box.max[0] &&
      this.max[0] >= box.min[0] &&
      this.min[1] <= box.max[1] &&
      this.max[1] >= box.min[1] &&
      this.min[2] <= box.max[2] &&
      this.max[2] >= box.min[2]
    );
  };

  intersectsSphere = (sphere) => {
    const closestX = Math.max(
      this.min[0],
      Math.min(sphere.center[0], this.max[0]),
    );
  
    const closestY = Math.max(
      this.min[1],
      Math.min(sphere.center[1], this.max[1]),
    );
  
    const closestZ = Math.max(
      this.min[2],
      Math.min(sphere.center[2], this.max[2]),
    );
  
    const dx = sphere.center[0] - closestX;
    const dy = sphere.center[1] - closestY;
    const dz = sphere.center[2] - closestZ;
  
    return dx * dx + dy * dy + dz * dz <= sphere.radius * sphere.radius;
  };

  transform = (matrix) => {
    const corners = this.getCorners();
  
    let minX = Infinity;
    let minY = Infinity;
    let minZ = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    let maxZ = -Infinity;
  
    corners.forEach((corner) => {
      const x = matrix[0] * corner[0] +
        matrix[4] * corner[1] +
        matrix[8] * corner[2] +
        matrix[12];
  
      const y = matrix[1] * corner[0] +
        matrix[5] * corner[1] +
        matrix[9] * corner[2] +
        matrix[13];
  
      const z = matrix[2] * corner[0] +
        matrix[6] * corner[1] +
        matrix[10] * corner[2] +
        matrix[14];
  
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      minZ = Math.min(minZ, z);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
      maxZ = Math.max(maxZ, z);
    });
  
    return new BoundingBox(
      [minX, minY, minZ],
      [maxX, maxY, maxZ],
    );
  };
}
