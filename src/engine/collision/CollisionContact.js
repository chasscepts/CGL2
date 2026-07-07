export class CollisionContact {
  constructor(options = {}) {
    /** @type {number[]} */
    this.normal = options.normal ?? [0, 1, 0];
    /** @type {number} */
    this.penetration = options.penetration ?? 0;
  }

  flipped = () => {
    return new CollisionContact({
      normal: [
        -this.normal[0],
        -this.normal[1],
        -this.normal[2],
      ],
      penetration: this.penetration,
    });
  };
}
