import { Component } from "../../core/Component.js";
  import { Vec3 } from "../../math/Vec3.js";
  import { UpdatePhase } from "../../core/UpdatePhase.js";

export class FollowTargetComponent extends Component {
  constructor(options = {}) {
    super();

    if (!options.target) {
      throw new Error("FollowTargetComponent requires a target.");
    }

    this.offset = options.offset ?? [0, 0, 0];
    this.target = options.target;
    this.updatePhase = UpdatePhase.late;
  }

  update = () => {
    const targetPosition = this.target.transform.getWorldPosition();

    this.gameObject.transform.setPositionArray(
      Vec3.add(targetPosition, this.offset),
    );
  };
}