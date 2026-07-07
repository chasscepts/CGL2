import { CollisionLayer } from "../../collision/CollisionLayer.js";
import { Component } from "../../core/Component.js";

/** @import { CollisionContact } from "../../collision/CollisionContact.js" */

export class ColliderComponent extends Component {
  constructor(options = {}) {
    super();
    
    this.bodyType = options.bodyType ?? "static";
    this.isTrigger = options.isTrigger ?? true;
    this.layer = options.layer ?? CollisionLayer.default;
    this.movable = options.movable ?? false;
    this.useGlobalResolution = options.useGlobalResolution ?? true;
  }

  getBounds = () => {
    throw new Error("ColliderComponent.getBounds must be implemented.");
  };

  getBroadPhaseBounds = () => {
    throw new Error("ColliderComponent.getBroadPhaseBounds must be implemented.");
  };

  /**
   * @param {ColliderComponent} other 
   * @returns { CollisionContact }
   */
  getContact = (other) => {
    return null;
  };

  intersects = (other) => {
    return false;
  };

  isDynamic = () => {
    return this.bodyType === "dynamic";
  };
  
  isStatic = () => {
    return this.bodyType === "static";
  };

  onCollision = (other, contact) => {};

  onTriggerEnter = (other) => {};

  onTriggerExit = (other) => {};

  onTriggerStay = (other) => {};
}
