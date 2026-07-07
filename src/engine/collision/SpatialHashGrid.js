export class SpatialHashGrid {
  constructor(options = {}) {
    this.cellSize = options.cellSize ?? 4;
    this.cells = new Map();
  }

  clear = () => {
    this.cells.clear();
  };

  createCellKey = (x, y, z) => {
    return `${x}:${y}:${z}`;
  };

  createPairKey = (a, b) => {
    const idA = a.gameObject.runtimeId;
    const idB = b.gameObject.runtimeId;

    return idA < idB
      ? `${idA}:${idB}`
      : `${idB}:${idA}`;
  };

  getCandidatePairs = () => {
    const pairMap = new Map();

    this.cells.forEach((cell) => {
      for (let aIndex = 0; aIndex < cell.length; aIndex += 1) {
        for (let bIndex = aIndex + 1; bIndex < cell.length; bIndex += 1) {
          const a = cell[aIndex];
          const b = cell[bIndex];
          const key = this.createPairKey(a, b);

          if (!pairMap.has(key)) {
            pairMap.set(key, {
              a,
              b,
            });
          }
        }
      }
    });

    return [...pairMap.values()];
  };

  getCellCoordinate = (value) => {
    return Math.floor(value / this.cellSize);
  };

  getCellRange = (bounds) => {
    return {
      maxX: this.getCellCoordinate(bounds.max[0]),
      maxY: this.getCellCoordinate(bounds.max[1]),
      maxZ: this.getCellCoordinate(bounds.max[2]),
      minX: this.getCellCoordinate(bounds.min[0]),
      minY: this.getCellCoordinate(bounds.min[1]),
      minZ: this.getCellCoordinate(bounds.min[2]),
    };
  };

  getOrCreateCell = (key) => {
    if (!this.cells.has(key)) {
      this.cells.set(key, []);
    }

    return this.cells.get(key);
  };

  getStats = () => {
    let occupiedCells = 0;
    let totalEntries = 0;

    this.cells.forEach((cell) => {
      occupiedCells += 1;
      totalEntries += cell.length;
    });

    return {
      cellSize: this.cellSize,
      occupiedCells,
      totalEntries,
    };
  };

  insert = (collider) => {
    const bounds = collider.getBroadPhaseBounds();
    const range = this.getCellRange(bounds);

    for (let x = range.minX; x <= range.maxX; x += 1) {
      for (let y = range.minY; y <= range.maxY; y += 1) {
        for (let z = range.minZ; z <= range.maxZ; z += 1) {
          const key = this.createCellKey(x, y, z);
          const cell = this.getOrCreateCell(key);

          cell.push(collider);
        }
      }
    }
  };

  query = (collider) => {
    const result = new Map();
    const bounds = collider.getBroadPhaseBounds();
    const range = this.getCellRange(bounds);
  
    for (let x = range.minX; x <= range.maxX; x += 1) {
      for (let y = range.minY; y <= range.maxY; y += 1) {
        for (let z = range.minZ; z <= range.maxZ; z += 1) {
          const key = this.createCellKey(x, y, z);
          const cell = this.cells.get(key);
  
          if (!cell) {
            continue;
          }
  
          cell.forEach((other) => {
            if (other === collider) {
              return;
            }
  
            result.set(other.gameObject.runtimeId, other);
          });
        }
      }
    }
  
    return [...result.values()];
  };

  rebuild = (colliders) => {
    this.clear();

    colliders.forEach((collider) => {
      this.insert(collider);
    });
  };
}
