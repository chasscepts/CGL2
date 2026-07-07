export class CollisionMatrix {
  constructor(options = {}) {
    this.defaultValue = options.defaultValue ?? true;
    this.rules = new Map();
  }

  createKey = (layerA, layerB) => {
    return layerA < layerB
      ? `${layerA}:${layerB}`
      : `${layerB}:${layerA}`;
  };

  disable = (layerA, layerB) => {
    const key = this.createKey(layerA, layerB);

    this.rules.set(key, false);
  };

  enable = (layerA, layerB) => {
    const key = this.createKey(layerA, layerB);

    this.rules.set(key, true);
  };

  shouldCollide = (layerA, layerB) => {
    const key = this.createKey(layerA, layerB);

    if (!this.rules.has(key)) {
      return this.defaultValue;
    }

    return this.rules.get(key);
  };

  toObject = () => {
    return {
      defaultValue: this.defaultValue,
      rules: Object.fromEntries(this.rules),
    };
  };
}
