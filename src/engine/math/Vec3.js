export class Vec3 {
  static add = (a, b) => {
    return [
      a[0] + b[0],
      a[1] + b[1],
      a[2] + b[2],
    ];
  };

  static cross = (a, b) => {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0],
    ];
  };

  static dot = (a, b) => {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  };

  static length = (v) => {
    return Math.hypot(v[0], v[1], v[2]);
  };

  static normalize = (v) => {
    const length = Vec3.length(v);

    if (length === 0) {
      return [0, 0, 0];
    }

    return [
      v[0] / length,
      v[1] / length,
      v[2] / length,
    ];
  };

  static projectOnPlane = (vector, normal) => {
    const amount = Vec3.dot(vector, normal);
  
    return Vec3.subtract(
      vector,
      Vec3.scale(normal, amount),
    );
  };

  static removeVertical = (vector) => {
    return [
      vector[0],
      0,
      vector[2],
    ];
  };

  static scale = (a, scalar) => {
    return [
      a[0] * scalar,
      a[1] * scalar,
      a[2] * scalar,
    ];
  };

  static subtract = (a, b) => {
    return [
      a[0] - b[0],
      a[1] - b[1],
      a[2] - b[2],
    ];
  };
}
