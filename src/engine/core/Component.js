import { UpdatePhase } from "./UpdatePhase.js";

/** @import { GameObject } from "./GameObject.js" */

let nextComponentRuntimeId = 1;

export class Component {
  constructor() {
    this.enabled = true;
    /** @type {GameObject} */
    this.gameObject = null;
    this.runtimeId = nextComponentRuntimeId;
    this.updatePhase = UpdatePhase.normal;
    this.updatePriority = 0;

    nextComponentRuntimeId += 1;
  }

  fixedUpdate = (fixedDeltaTime) => {};

  onAttach = (gameObject) => {
    this.gameObject = gameObject;
  };

  onDestroy = () => {
    // Optional destroy hook.
  };

  onDisable = () => {
    // Optional disable hook.
  };
  
  onEnable = () => {
    // Optional enable hook.
  };

  render = (context) => {
    // Optional render hook.
  };

  start = () => {
    // Optional start hook.
  };

  update = (deltaTime) => {
    // Optional update hook.
  };
}
