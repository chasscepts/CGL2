import { SpatialHashGrid } from "./SpatialHashGrid.js";

export class CollisionWorld {
  constructor(options = {}) {
    this.cellSize = options.cellSize ?? 4;
    this.dynamicColliders = [];
    this.dynamicGrid = new SpatialHashGrid({
      cellSize: this.cellSize,
    });
    this.isPrepared = false;
    this.staticColliders = [];
    this.staticDirty = true;
    this.staticGrid = new SpatialHashGrid({
      cellSize: this.cellSize,
    });
    this.staticSignature = "";
  }

  clear = () => {
    this.dynamicColliders = [];
    this.dynamicGrid.clear();
    this.staticColliders = [];
    this.staticDirty = true;
    this.staticGrid.clear();
    this.isPrepared = false;
  };

  createPairKey = (a, b) => {
    const idA = a.gameObject.runtimeId;
    const idB = b.gameObject.runtimeId;
  
    return idA < idB
      ? `${idA}:${idB}`
      : `${idB}:${idA}`;
  };

  createStaticSignature = (colliders) => {
    return colliders
      .map((collider) => {
        return collider.gameObject.runtimeId;
      })
      .sort((a, b) => {
        return a - b;
      })
      .join(",");
  };

  getDynamicPairs = () => {
    return this.dynamicGrid.getCandidatePairs();
  };

  getDynamicStaticPairs = () => {
    const pairMap = new Map();
  
    this.dynamicColliders.forEach((dynamicCollider) => {
      const staticCandidates = this.staticGrid.query(dynamicCollider);
  
      staticCandidates.forEach((staticCollider) => {
        const key = this.createPairKey(dynamicCollider, staticCollider);
  
        if (!pairMap.has(key)) {
          pairMap.set(key, {
            a: dynamicCollider,
            b: staticCollider,
          });
        }
      });
    });
  
    return [...pairMap.values()];
  };

  getPotentialPairs = () => {
    this.rebuildStaticGridIfNeeded();
    this.rebuildDynamicGrid();
  
    return this.getPotentialPairsFromPreparedWorld();
  };

  getPotentialPairsFromPreparedWorld = () => {
    return [
      ...this.getDynamicPairs(),
      ...this.getDynamicStaticPairs(),
    ];
  };

  getStats = () => {
    const dynamicStats = this.dynamicGrid.getStats();
    const staticStats = this.staticGrid.getStats();
  
    return {
      dynamicColliders: this.dynamicColliders.length,
      dynamicGridCells: dynamicStats.occupiedCells,
      dynamicGridEntries: dynamicStats.totalEntries,
      gridCells: dynamicStats.occupiedCells + staticStats.occupiedCells,
      staticColliders: this.staticColliders.length,
      staticGridCells: staticStats.occupiedCells,
      staticGridEntries: staticStats.totalEntries,
    };
  };

  markStaticDirty = () => {
    this.staticDirty = true;
  };

  prepare = (colliders) => {
    this.setColliders(colliders);
    this.rebuildStaticGridIfNeeded();
    this.rebuildDynamicGrid();
    this.isPrepared = true;
  };

  query = (collider) => {
    if (!this.isPrepared) {
      throw new Error("CollisionWorld.query called before world was prepared.");
    }

    if (collider.isDynamic()) {
      return this.queryDynamicCollider(collider);
    }
  
    return this.queryStaticCollider(collider);
  };

  queryDynamicCollider = (collider) => {
    const result = new Map();
    const dynamicCandidates = this.dynamicGrid.query(collider);
    const staticCandidates = this.staticGrid.query(collider);
  
    dynamicCandidates.forEach((other) => {
      if (other === collider) {
        return;
      }
  
      result.set(other.gameObject.runtimeId, other);
    });
  
    staticCandidates.forEach((other) => {
      if (other === collider) {
        return;
      }
  
      result.set(other.gameObject.runtimeId, other);
    });
  
    return [...result.values()];
  };

  queryStaticCollider = (collider) => {
    const result = new Map();
    const dynamicCandidates = this.dynamicGrid.query(collider);
  
    dynamicCandidates.forEach((other) => {
      if (other === collider) {
        return;
      }
  
      result.set(other.gameObject.runtimeId, other);
    });
  
    return [...result.values()];
  };

  rebuildDynamicGrid = () => {
    this.dynamicGrid.rebuild(this.dynamicColliders);
  };

  rebuildStaticGridIfNeeded = () => {
    if (!this.staticDirty) {
      return;
    }
  
    this.staticGrid.rebuild(this.staticColliders);
    this.staticDirty = false;
  };

  setColliders = (colliders) => {
    const dynamicColliders = [];
    const staticColliders = [];
  
    colliders.forEach((collider) => {
      if (collider.isDynamic()) {
        dynamicColliders.push(collider);
        return;
      }
  
      staticColliders.push(collider);
    });
    
    this.dynamicColliders = dynamicColliders;
  
    const nextStaticSignature = this.createStaticSignature(staticColliders);
  
    if (nextStaticSignature !== this.staticSignature) {
      this.staticColliders = staticColliders;
      this.staticDirty = true;
      this.staticSignature = nextStaticSignature;
    }
  };
}
