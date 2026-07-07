export class Keyboard {
  constructor(target = window) {
    this.downKeys = new Set();
    this.pressedKeys = new Set();
    this.releasedKeys = new Set();
    this.target = target;

    this.target.addEventListener("keydown", this.handleKeyDown);
    this.target.addEventListener("keyup", this.handleKeyUp);
  }

  destroy = () => {
    this.target.removeEventListener("keydown", this.handleKeyDown);
    this.target.removeEventListener("keyup", this.handleKeyUp);
  };

  endFrame = () => {
    this.pressedKeys.clear();
    this.releasedKeys.clear();
  };

  handleKeyDown = (event) => {
    const key = event.key.toLowerCase();
    
    if (!this.downKeys.has(key)) {
      this.pressedKeys.add(key);
    }

    this.downKeys.add(key);
  };

  handleKeyUp = (event) => {
    const key = event.key.toLowerCase();

    this.downKeys.delete(key);
    this.releasedKeys.add(key);
  };

  isKeyDown = (key) => {
    return this.downKeys.has(key);
  };

  wasKeyPressed = (key) => {
    return this.pressedKeys.has(key);
  };

  wasKeyReleased = (key) => {
    return this.releasedKeys.has(key);
  };
}
