import { UpdateScheduler } from "../core/UpdateScheduler.js";
import { UpdatePhase } from "../core/UpdatePhase.js";

/** @import { CameraComponent } from '../components/CameraComponent.js' */
/** @import { GameObject } from '../core/GameObject.js' */

/**
 * @typedef {Function} TranverseCallback
 * @param {GameObject} gameObject
 * @returns {void}
 */

const DEFAULT_BACKGROUND_COLOR = [0.08, 0.09, 0.12, 1.0];
const DEFAULT_ENVIRONMENT = {
  ambientColor: [1.0, 1.0, 1.0],
  ambientStrength: 0.15,
  fog: {
    color: [0.08, 0.09, 0.12],
    enabled: false,
    far: 50.0,
    near: 10.0,
  },
  skyColor: [0.08, 0.09, 0.12],
};

export class Scene {
  constructor() {
    /** @type {CameraComponent} */
    this.activeCamera = null;
    this.activeCameraId = null;
    this.backgroundColor = [...DEFAULT_BACKGROUND_COLOR];
    this.description = "";
    this.destroyQueue = [];
    this.environment = { ...DEFAULT_ENVIRONMENT };
    /** @type {GameObject[]} */
    this.gameObjects = [];
    this.name = "Untitled Scene";
    this.updateScheduler = new UpdateScheduler();
  }

  /**
   * @param {GameObject} gameObject 
   * @returns {GameObject}
   */
  add = (gameObject) => {
    if (!this.gameObjects.includes(gameObject)) {
      gameObject.scene = this;

      this.gameObjects.push(gameObject);
    }

    return gameObject;
  };

  addHierarchy = (gameObject) => {
    gameObject.traverse((item) => {
      this.add(item);
    });
  
    return gameObject;
  };

  clear = (options = {}) => {
    const keepObjects = new Set(options.keepObjects ?? []);
  
    options.keepHierarchies?.forEach((gameObject) => {
      gameObject.traverse((item) => {
        keepObjects.add(item);
      });
    });
  
    const rootObjects = this.gameObjects.filter((gameObject) => {
      if (gameObject.parent) {
        return false;
      }
  
      return !keepObjects.has(gameObject);
    });
  
    rootObjects.forEach((gameObject) => {
      gameObject.destroyImmediate();
    });
  
    this.gameObjects = this.gameObjects.filter((gameObject) => {
      return keepObjects.has(gameObject);
    });
  
    this.destroyQueue = [];
  };

  destroy = (gameObject) => {
    gameObject.destroy();
  };

  destroyAll = () => {
    this.gameObjects.forEach((gameObject) => {
      if (!gameObject.parent) {
        gameObject.destroyImmediate();
      }
    });
  
    this.activeCamera = null;
    this.destroyQueue = [];
    this.gameObjects = [];
  };

  findById = (id) => {
    return this.gameObjects.find((gameObject) => {
      return gameObject.id === id;
    });
  };

  findByName = (name) => {
    return this.gameObjects.find((gameObject) => {
      return gameObject.name === name;
    });
  };

  fixedUpdate = (fixedDeltaTime) => {
    this.startPendingObjects();
    this.updateScheduler.fixedUpdate(this, fixedDeltaTime);
  };

  fixedUpdatePhase = (fixedDeltaTime, phase) => {
    this.startPendingObjects();
  
    this.updateScheduler.runPhase(
      this,
      fixedDeltaTime,
      "fixedUpdate",
      phase,
    );
  };

  fixedUpdatePhases = (fixedDeltaTime, phases) => {
    this.startPendingObjects();
  
    this.updateScheduler.runPhases(
      this,
      fixedDeltaTime,
      "fixedUpdate",
      phases,
    );
  };

  flushDestroyQueue = () => {
    if (this.destroyQueue.length === 0) {
      return;
    }
  
    const destroyedObjects = new Set();
  
    this.destroyQueue.forEach((gameObject) => {
      gameObject.traverse((item) => {
        destroyedObjects.add(item);
      });
  
      gameObject.destroyImmediate();
    });
  
    this.gameObjects = this.gameObjects.filter((gameObject) => {
      return !destroyedObjects.has(gameObject);
    });
  
    this.destroyQueue = [];
  };
  
  getActiveCamera = () => {
    return this.activeCamera;
  };
  
  getActiveCameraId = () => {
    return this.activeCameraId;
  };
  
  getBackgroundColor = () => {
    return this.backgroundColor;
  };

  getDescription = () => {
    return this.description;
  };
  
  /**
   * This method traverses the scene's game objects and collects components of the specified type, filtering out inactive game objects and disabled components.
   * @template T
   * @param {T} ComponentType
   * @returns {T[]} An array of components of the specified type that are attached to active game objects in the scene.
   * @example
   */
  getComponents = (ComponentType) => {
    /** @type {ComponentType[]} */
    const components = [];

    this.gameObjects.forEach((gameObject) => {
      if (!gameObject.active) {
        return;
      }

      gameObject.components.forEach((component) => {
        if (!component.enabled) {
          return;
        }

        if (component instanceof ComponentType) {
          components.push(component);
        }
      });
    });

    return components;
  };

  getEnvironment = () => {
    return this.environment;
  };
  
  getName = () => {
    return this.name;
  };

  queueDestroy = (gameObject) => {
    if (this.destroyQueue.includes(gameObject)) {
      return;
    }
  
    this.destroyQueue.push(gameObject);
  };

  remove = (gameObject) => {
    this.destroy(gameObject);
  };

  render = (context) => {
    this.gameObjects.forEach((gameObject) => {
      if (gameObject.parent) {
        return;
      }
  
      gameObject.render(context);
    });
  };

  resetSettings = () => {
    this.backgroundColor = [...DEFAULT_BACKGROUND_COLOR];
    this.description = "";
    this.environment = { ...DEFAULT_ENVIRONMENT };
    this.name = "Untitled Scene";
  };
  
  setActiveCamera = (camera, id = null) => {
    this.activeCamera = camera;
    this.activeCameraId = id;
  };

  setBackgroundColor = (color) => {
    this.backgroundColor = [...color];
  };
  
  setEnvironment = (environment = {}) => {
    const currentFog = this.environment.fog;
    const nextFog = environment.fog ?? {};
  
    this.environment = {
      ambientColor: environment.ambientColor ?? this.environment.ambientColor,
      ambientStrength: environment.ambientStrength ?? this.environment.ambientStrength,
      fog: {
        color: nextFog.color ?? currentFog.color,
        enabled: nextFog.enabled ?? currentFog.enabled,
        far: nextFog.far ?? currentFog.far,
        near: nextFog.near ?? currentFog.near,
      },
      skyColor: environment.skyColor ?? this.environment.skyColor,
    };
  };

  setDescription = (description) => {
    this.description = description;
  };
  
  setName = (name) => {
    this.name = name;
  };

  /**
   * @param {GameObject} gameObject
   */
  startPendingObject = (gameObject) => {
    if (gameObject.started) {
      return;
    }

    if (!gameObject.active) {
      return;
    }

    if (gameObject.pendingDestroy || gameObject.destroyed) {
      return;
    }

    gameObject.start();
  };

  startPendingObjects = () => {
    this.traverse(this.startPendingObject);
  };

  /**
   * @param {TranverseCallback} callback 
   */
  traverse = (callback) => {
    this.gameObjects.forEach((gameObject) => {
      if (gameObject.parent) {
        return;
      }
  
      gameObject.traverse(callback);
    });
  };

  update = (deltaTime) => {
    this.startPendingObjects();
    this.updateScheduler.update(this, deltaTime);
  };
}