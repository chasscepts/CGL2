import { CharacterControllerComponent } from "../../engine/components/collision/CharacterControllerComponent.js";
import { Component } from "../../engine/core/Component.js";
import { Vec3 } from "../../engine/math/Vec3.js";
import { UpdatePhase } from "../../engine/core/UpdatePhase.js";

/** @import { Input } from '../../engine/input/Input.js' */

export class PlayerController extends Component {
  /**
   * @param {Object} options
   * @param {Input} options.input
   */
  constructor(options = {}) {
    super();

    if (!options.input) {
      throw new Error("PlayerController requires input.");
    }

    /** @type {CharacterControllerComponent} */
    this.characterController = null;
    this.input = options.input;
    this.updatePhase = UpdatePhase.input;
    this.updatePriority = 0;
  }

  getMoveInput = () => {
    let movement = [0, 0, 0];

    if (this.input.keyboard.isKeyDown("i")) {
      movement = Vec3.add(movement, [0, 0, -1]);
    }

    if (this.input.keyboard.isKeyDown("k")) {
      movement = Vec3.add(movement, [0, 0, 1]);
    }

    if (this.input.keyboard.isKeyDown("l")) {
      movement = Vec3.add(movement, [1, 0, 0]);
    }

    if (this.input.keyboard.isKeyDown("j")) {
      movement = Vec3.add(movement, [-1, 0, 0]);
    }

    if (Vec3.length(movement) === 0) {
      return movement;
    }

    return Vec3.normalize(movement);
  };

  onAttach = (gameObject) => {
    this.gameObject = gameObject;
    this.characterController = gameObject.getComponent(CharacterControllerComponent);

    if (!this.characterController) {
      throw new Error("PlayerController requires CharacterControllerComponent.");
    }
  };

  update = () => {
    this.characterController.setMoveInput(
      this.getMoveInput(),
    );

    if (this.input.keyboard.wasKeyPressed(" ")) {
      this.characterController.requestJump();
    }
    
    if (this.input.keyboard.isKeyDown(" ")) {
      this.characterController.holdJump();
    }
    
    if (this.input.keyboard.wasKeyReleased(" ")) {
      this.characterController.releaseJump();
    }

    if (this.input.keyboard.wasKeyPressed("5")) {
      this.characterController.logContacts();
    }
  };
}
