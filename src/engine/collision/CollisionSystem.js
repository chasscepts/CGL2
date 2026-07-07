import { Vec3 } from "../math/Vec3.js";
import { createDefaultCollisionMatrix } from "./createDefaultCollisionMatrix.js";
import { CollisionWorld } from "./CollisionWorld.js";

/** @import { ColliderComponent } from "../components/collision/ColliderComponent.js" */
/** @import { CollisionContact } from "./CollisionContact.js" */

export class CollisionSystem {
  constructor(options = {}) {
    this.activePairs = new Map();
    this.broadPhase = options.broadPhase ?? "collisionWorld";
    this.matrix = options.matrix ?? createDefaultCollisionMatrix();
    this.world = new CollisionWorld({
      cellSize: options.cellSize ?? 4,
    });
    this.stats = {
      ...this.world.getStats(),
      activePairs: 0,
      broadPhasePairs: 0,
      layerSkipped: 0,
      tests: 0,
      totalPairs: 0,
    };
  }

  createPairKey = (a, b) => {
    const idA = a.gameObject.runtimeId;
    const idB = b.gameObject.runtimeId;

    return idA < idB
      ? `${idA}:${idB}`
      : `${idB}:${idA}`;
  };

  getAllPairs = (colliders) => {
    const pairs = [];
  
    for (let aIndex = 0; aIndex < colliders.length; aIndex += 1) {
      for (let bIndex = aIndex + 1; bIndex < colliders.length; bIndex += 1) {
        pairs.push({
          a: colliders[aIndex],
          b: colliders[bIndex],
        });
      }
    }
  
    return pairs;
  };

  /**
   * @param {ColliderComponent} collider 
   * @param {ColliderComponent[]} colliders
   * @returns {{ collider: ColliderComponent, contact: CollisionContact }[]}
   */
  getContacts = (collider, colliders) => {
    const contacts = [];
    const candidates = this.queryCandidates(collider, colliders);
  
    candidates.forEach((other) => {
      if (other === collider) {
        return;
      }
  
      if (!this.shouldTest(collider, other)) {
        return;
      }
  
      if (this.isTriggerPair(collider, other)) {
        return;
      }
  
      const contact = collider.getContact(other);
  
      if (!contact) {
        return;
      }
  
      contacts.push({
        collider: other,
        contact,
      });
    });
  
    return contacts;
  };

  getPotentialPairs = (colliders) => {
    if (this.broadPhase === "allPairs") {
      return this.getAllPairs(colliders);
    }
  
    this.world.setColliders(colliders);
  
    return this.world.getPotentialPairs();
  };

  getStats = () => {
    return { ...this.stats };
  };

  getTotalPairCount = (count) => {
    return (count * (count - 1)) / 2;
  };

  handleExitedPairs = (nextPairs) => {
    this.activePairs.forEach((pair, pairKey) => {
      if (nextPairs.has(pairKey)) {
        return;
      }
  
      if (!pair.isTrigger) {
        return;
      }
  
      if (
        !pair.a.gameObject.destroyed &&
        !pair.a.gameObject.pendingDestroy &&
        !pair.b.gameObject.destroyed &&
        !pair.b.gameObject.pendingDestroy
      ) {
        pair.a.onTriggerExit(pair.b);
        pair.b.onTriggerExit(pair.a);
      }
    });
  };

  isSolidPair = (a, b) => {
    return !a.isTrigger && !b.isTrigger;
  };

  isTriggerPair = (a, b) => {
    return a.isTrigger || b.isTrigger;
  };

  markStaticDirty = () => {
    this.world.markStaticDirty();
  };

  moveCollider = (collider, movement) => {
    const position = collider.gameObject.transform.position;

    collider.gameObject.transform.setPosition(
      position[0] + movement[0],
      position[1] + movement[1],
      position[2] + movement[2],
    );
  };

  processPotentialPairs = (colliders, potentialPairs) => {
    const nextPairs = new Map();
    const worldStats = this.world.getStats();
  
    this.stats = {
      ...worldStats,
      activePairs: 0,
      broadPhasePairs: potentialPairs.length,
      layerSkipped: 0,
      tests: 0,
      totalPairs: this.getTotalPairCount(colliders.length),
    };
  
    potentialPairs.forEach((pair) => {
      const a = pair.a;
      const b = pair.b;
  
      if (!this.shouldTest(a, b)) {
        return;
      }
  
      this.stats.tests += 1;
  
      const contact = a.getContact(b);
  
      if (!contact) {
        return;
      }
  
      const pairKey = this.createPairKey(a, b);
  
      nextPairs.set(pairKey, {
        a,
        b,
        isTrigger: this.isTriggerPair(a, b),
      });
  
      if (this.isTriggerPair(a, b)) {
        if (this.activePairs.has(pairKey)) {
          a.onTriggerStay(b);
          b.onTriggerStay(a);
        } else {
          a.onTriggerEnter(b);
          b.onTriggerEnter(a);
        }
  
        return;
      }
  
      if (a.useGlobalResolution && b.useGlobalResolution) {
        this.resolveCollision(a, b, contact);
      }
  
      a.onCollision(b, contact);
      b.onCollision(a, contact.flipped());
    });
  
    this.handleExitedPairs(nextPairs);
  
    this.activePairs = nextPairs;
    this.stats.activePairs = this.activePairs.size;
  };

  prepareWorld = (colliders) => {
    this.world.prepare(colliders);
  };

  queryCandidates = (collider, colliders) => {
    if (this.broadPhase === "allPairs") {
      return colliders;
    }
  
    return this.world.query(collider);
  };

  refreshDynamicWorld = () => {
    this.world.rebuildDynamicGrid();
    this.world.isPrepared = true;
  };

  resolveCollision = (a, b, contact) => {
    if (!a.movable && !b.movable) {
      return;
    }

    if (a.movable && b.movable) {
      this.moveCollider(
        a,
        Vec3.scale(contact.normal, -contact.penetration * 0.5),
      );

      this.moveCollider(
        b,
        Vec3.scale(contact.normal, contact.penetration * 0.5),
      );

      return;
    }

    if (a.movable) {
      this.moveCollider(
        a,
        Vec3.scale(contact.normal, -contact.penetration),
      );

      return;
    }

    if (b.movable) {
      this.moveCollider(
        b,
        Vec3.scale(contact.normal, contact.penetration),
      );
    }
  };

  shouldTest = (a, b) => {
    if (!a.enabled || !b.enabled) {
      return false;
    }

    if (!a.gameObject.active || !b.gameObject.active) {
      return false;
    }

    if (a.gameObject.pendingDestroy || b.gameObject.pendingDestroy) {
      return false;
    }

    if (!this.matrix.shouldCollide(a.layer, b.layer)) {
      this.stats.layerSkipped += 1;

      return false;
    }

    return true;
  };

  update = (colliders) => {
    const potentialPairs = this.getPotentialPairs(colliders);
  
    this.processPotentialPairs(
      colliders,
      potentialPairs,
    );
  };

  updatePrepared = (colliders) => {
    const potentialPairs = this.world.getPotentialPairsFromPreparedWorld();
  
    this.processPotentialPairs(
      colliders,
      potentialPairs,
    );
  };
}
