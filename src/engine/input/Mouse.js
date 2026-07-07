export class Mouse {
  constructor(target) {
    this.deltaX = 0;
    this.deltaY = 0;
    this.downButtons = new Set();
    this.isPointerLocked = false;
    this.position = [0, 0];
    this.pressedButtons = new Set();
    this.releasedButtons = new Set();
    this.target = target;
    this.wheelDelta = 0;
    
    document.addEventListener("pointerlockchange", this.handlePointerLockChange);

    this.target.addEventListener("mousedown", this.handleMouseDown);
    this.target.addEventListener("mousemove", this.handleMouseMove);
    this.target.addEventListener("mouseup", this.handleMouseUp);
    this.target.addEventListener("wheel", this.handleWheel, {
      passive: true,
    });
    this.target.addEventListener("contextmenu", this.handleContextMenu);
  }

  handleContextMenu = (event) => {
    event.preventDefault();
  };

  destroy = () => {
    document.removeEventListener("pointerlockchange", this.handlePointerLockChange);

    this.target.removeEventListener("mousedown", this.handleMouseDown);
    this.target.removeEventListener("mousemove", this.handleMouseMove);
    this.target.removeEventListener("mouseup", this.handleMouseUp);
    this.target.removeEventListener("wheel", this.handleWheel);
    this.target.removeEventListener("contextmenu", this.handleContextMenu);
  };

  endFrame = () => {
    this.deltaX = 0;
    this.deltaY = 0;
    this.wheelDelta = 0;
    this.pressedButtons.clear();
    this.releasedButtons.clear();
  };

  handleMouseDown = (event) => {
    if (!this.downButtons.has(event.button)) {
      this.pressedButtons.add(event.button);
    }

    this.downButtons.add(event.button);
  };

  handleMouseMove = (event) => {
    const rect = this.target.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    this.deltaX += event.movementX;
    this.deltaY += event.movementY;
    this.position = [x, y];
  };

  handleMouseUp = (event) => {
    this.downButtons.delete(event.button);
    this.releasedButtons.add(event.button);
  };

  handleWheel = (event) => {
    this.wheelDelta += event.deltaY;
  };

  handlePointerLockChange = () => {
    this.isPointerLocked = document.pointerLockElement === this.target;
  };
  
  requestPointerLock = () => {
    this.target.requestPointerLock();
  };

  isButtonDown = (button) => {
    return this.downButtons.has(button);
  };

  isLeftButtonDown = () => {
    return this.isButtonDown(0);
  };

  isMiddleButtonDown = () => {
    return this.isButtonDown(1);
  };

  isRightButtonDown = () => {
    return this.isButtonDown(2);
  };

  wasButtonPressed = (button) => {
    return this.pressedButtons.has(button);
  };

  wasButtonReleased = (button) => {
    return this.releasedButtons.has(button);
  };
}