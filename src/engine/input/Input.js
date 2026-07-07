import { Keyboard } from "./Keyboard.js";
import { Mouse } from "./Mouse.js";

export class Input {
  constructor(options = {}) {
    this.keyboard = new Keyboard(options.keyboardTarget ?? window);
    this.mouse = new Mouse(options.mouseTarget);
  }

  destroy = () => {
    this.keyboard.destroy();
    this.mouse.destroy();
  };

  endFrame = () => {
    this.keyboard.endFrame();
    this.mouse.endFrame();
  };
}