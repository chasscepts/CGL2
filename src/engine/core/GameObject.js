import { Transform } from "./Transform.js";

let nextRuntimeId = 1;

export class GameObject {
  constructor(name = "GameObject") {
    this.active = true;
    this.children = [];
    this.components = [];
    this.destroyed = false;
    this.id = null;
    this.name = name;
    this.parent = null;
    this.pendingDestroy = false;
    this.persistent = false;
    this.runtimeId = nextRuntimeId;
    nextRuntimeId += 1;
    this.scene = null;
    this.started = false;
    this.transform = new Transform();
  }

  addChild = (child) => {
    if (child.parent) {
      child.parent.removeChild(child);
    }

    child.parent = this;
    child.scene = this.scene;

    this.children.push(child);
    this.transform.addChild(child.transform);

    return child;
  };

  addComponent = (component) => {
    component.onAttach(this);

    this.components.push(component);

    return component;
  };

  destroy = () => {
    if (this.pendingDestroy || this.destroyed) {
      return;
    }

    this.pendingDestroy = true;

    if (this.scene) {
      this.scene.queueDestroy(this);
    }
  };

  destroyImmediate = () => {
    if (this.destroyed) {
      return;
    }

    this.children.forEach((child) => {
      child.destroyImmediate();
    });

    this.components.forEach((component) => {
      component.onDestroy();
    });

    if (this.parent) {
      this.parent.removeChild(this);
    }

    this.active = false;
    this.children = [];
    this.components = [];
    this.destroyed = true;
    this.pendingDestroy = false;
    this.scene = null;
  };

  /**
   * This method retrieves the first component of the specified type attached to the game object.
   * @template T
   * @param {T} ComponentType
   * @returns {T}
   */
  getComponent = (ComponentType) => {
    return this.components.find((component) => {
      return component instanceof ComponentType;
    });
  };

  /**
   * @template T
   * @param {T} ComponentType 
   * @returns {T[]}
   */
  getComponents = (ComponentType) => {
    return this.components.filter((component) => {
      return component instanceof ComponentType;
    });
  };

  isActiveInHierarchy = () => {
    if (!this.active) {
      return false;
    }
  
    if (!this.parent) {
      return true;
    }
  
    return this.parent.isActiveInHierarchy();
  };

  removeChild = (child) => {
    this.children = this.children.filter((item) => {
      return item !== child;
    });

    this.transform.removeChild(child.transform);

    if (child.parent === this) {
      child.parent = null;
      child.scene = null;
    }
  };

  removeComponent = (component) => {
    this.components = this.components.filter((item) => {
      return item !== component;
    });
  
    component.onDestroy();
    component.gameObject = null;
  };

  removeComponentType = (ComponentType) => {
    const componentsToRemove = this.getComponents(ComponentType);

    componentsToRemove.forEach((component) => {
      this.removeComponent(component);
    });
  };

  render = (context) => {
    if (!this.active || this.pendingDestroy || this.destroyed) {
      return;
    }

    this.components.forEach((component) => {
      if (!component.enabled) {
        return;
      }

      component.render(context);
    });

    this.children.forEach((child) => {
      child.render(context);
    });
  };

  setParent = (parent) => {
    if (!parent) {
      if (this.parent) {
        this.parent.removeChild(this);
      }

      return;
    }

    parent.addChild(this);
  };

  start = () => {
    if (this.started) {
      return;
    }

    this.components.forEach((component) => {
      component.start();
    });

    this.started = true;
  };

  traverse = (callback) => {
    callback(this);

    this.children.forEach((child) => {
      child.traverse(callback);
    });
  };

  update = (deltaTime) => {
    this.components
      .filter((component) => {
        return component.enabled;
      })
      .sort((a, b) => {
        return a.updatePriority - b.updatePriority;
      })
      .forEach((component) => {
        component.update(deltaTime);
      });

    this.children.forEach((child) => {
      child.update(deltaTime);
    });
  };
}
