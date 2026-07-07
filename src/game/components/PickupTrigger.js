import { CollisionLayer } from "../../engine/collision/CollisionLayer.js";
import { SphereCollider } from "../../engine/components/collision/SphereCollider.js";

export class PickupTrigger extends SphereCollider {
  constructor(options = {}) {
    super({
      ...options,
      isTrigger: true,
    });

    this.kind = options.kind ?? "coin";
    this.value = options.value ?? 1;
  }

  onTriggerEnter = (other) => {
    if (other.layer !== CollisionLayer.player) {
      return;
    }

    console.log(`Collected ${this.kind}: ${this.value}`);

    this.gameObject.destroy();
  };
}