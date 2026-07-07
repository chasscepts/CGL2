import { GameObject } from "../core/GameObject.js";
import { SceneReferenceResolver } from "./SceneReferenceResolver.js";
import { CameraComponent } from "../components/CameraComponent.js";

export class SceneBuilder {
  constructor(options) {
    if (!options.componentRegistry) {
      throw new Error("SceneBuilder requires a componentRegistry.");
    }

    if (!options.context) {
      throw new Error("SceneBuilder requires a context.");
    }

    if (!options.scene) {
      throw new Error("SceneBuilder requires a scene.");
    }

    this.componentRegistry = options.componentRegistry;
    this.context = options.context;
    this.lastResolver = null;
    this.scene = options.scene;
  }

  applyActiveCamera = (definition, resolver) => {
    if (!definition.activeCamera) {
      return;
    }
  
    const cameraObject = resolver.getObject(definition.activeCamera);
    const camera = cameraObject.getComponent(CameraComponent);
  
    if (!camera) {
      throw new Error(
        `Active camera "${definition.activeCamera}" does not have a CameraComponent.`,
      );
    }
  
    this.scene.setActiveCamera(camera, definition.activeCamera);
  };

  applyComponents = (gameObject, components, context) => {
    components.forEach((componentDefinition) => {
      try {
        const component = this.createComponent(componentDefinition, context);

        gameObject.addComponent(component);
      } catch (error) {
        throw new Error(
          `Failed to create component "${componentDefinition.type}" on "${gameObject.name}": ${error.message}`,
        );
      }
    });
  };

  applyComponentsRecursive = (record, context) => {
    this.applyComponents(record.gameObject, record.components, context);

    record.children.forEach((childRecord) => {
      this.applyComponentsRecursive(childRecord, context);
    });
  };

  applySceneSettings = (definition) => {
    let bgApplied = false;

    if (definition.name) {
      this.scene.setName(definition.name);
    }
  
    if (definition.backgroundColor) {
      this.scene.setBackgroundColor(definition.backgroundColor);
      bgApplied = true;
    }

    if (definition.description) {
      this.scene.setDescription(definition.description);
    }
  
    if (definition.environment) {
      this.scene.setEnvironment(definition.environment);

      if (!bgApplied && definition.environment.skyColor) {
        this.scene.setBackgroundColor([...definition.environment.skyColor, 1.0]);
      }
    }
  };

  applyTransform = (gameObject, transform = {}) => {
    const position = transform.position ?? [0, 0, 0];
    const rotation = transform.rotation ?? [0, 0, 0];
    const scale = transform.scale ?? [1, 1, 1];

    gameObject.transform.setPositionArray(position);
    gameObject.transform.setRotationArray(rotation);
    gameObject.transform.setScaleArray(scale);
  };

  build = (definition) => {
    this.validateSceneDefinition(definition);
    this.scene.resetSettings();
    this.applySceneSettings(definition);

    const resolver = new SceneReferenceResolver();

    const buildContext = {
      ...this.context,
      resolver,
    };

    const records = definition.objects.map((objectDefinition) => {
      return this.createGameObjectRecord(objectDefinition, resolver);
    });

    records.forEach((record) => {
      this.applyComponentsRecursive(record, buildContext);
    });

    records.forEach((record) => {
      this.scene.addHierarchy(record.gameObject);
    });
    
    this.applyActiveCamera(definition, resolver);
    
    this.lastResolver = resolver;

    return records.map((record) => {
      return record.gameObject;
    });
  };

  createComponent = (definition, context) => {
    this.validateComponentDefinition(definition);

    return this.componentRegistry.create(
      definition.type,
      context,
      definition,
    );
  };

  createGameObjectRecord = (definition, resolver) => {
    this.validateObjectDefinition(definition);

    const gameObject = new GameObject(definition.name ?? "GameObject");
    const children = definition.children ?? [];
    const childRecords = [];

    gameObject.id = definition.id ?? null;

    this.applyTransform(gameObject, definition.transform);

    if (gameObject.id) {
      resolver.registerObject(gameObject.id, gameObject);
    }

    children.forEach((childDefinition) => {
      const childRecord = this.createGameObjectRecord(childDefinition, resolver);

      gameObject.addChild(childRecord.gameObject);
      childRecords.push(childRecord);
    });

    return {
      children: childRecords,
      components: definition.components ?? [],
      definition,
      gameObject,
    };
  };

  validateColor = (color, label) => {
    if (!Array.isArray(color) || color.length !== 4) {
      throw new Error(`Scene ${label} must be an array with 4 numbers.`);
    }
  
    color.forEach((value) => {
      if (typeof value !== "number") {
        throw new Error(`Scene ${label} values must be numbers.`);
      }
    });
  };

  validateComponentDefinition = (definition) => {
    if (!definition) {
      throw new Error("Component definition is missing.");
    }

    if (!definition.type) {
      throw new Error("Component definition requires a type.");
    }
  };

  validateEnvironment = (environment) => {
    if (typeof environment !== "object") {
      throw new Error("Scene environment must be an object.");
    }
  
    if (environment.ambientColor) {
      this.validateVec3(environment.ambientColor, "environment.ambientColor");
    }
  
    if (
      environment.ambientStrength !== undefined &&
      typeof environment.ambientStrength !== "number"
    ) {
      throw new Error("Scene environment.ambientStrength must be a number.");
    }
  
    if (environment.fog) {
      this.validateFog(environment.fog);
    }
  
    if (environment.skyColor) {
      this.validateVec3(environment.skyColor, "environment.skyColor");
    }
  };

  validateFog = (fog) => {
    if (typeof fog !== "object") {
      throw new Error("Scene environment.fog must be an object.");
    }
  
    if (fog.color) {
      this.validateVec3(fog.color, "environment.fog.color");
    }
  
    if (fog.enabled !== undefined && typeof fog.enabled !== "boolean") {
      throw new Error("Scene environment.fog.enabled must be a boolean.");
    }
  
    if (fog.far !== undefined && typeof fog.far !== "number") {
      throw new Error("Scene environment.fog.far must be a number.");
    }
  
    if (fog.near !== undefined && typeof fog.near !== "number") {
      throw new Error("Scene environment.fog.near must be a number.");
    }
  
    if (
      typeof fog.near === "number" &&
      typeof fog.far === "number" &&
      fog.near >= fog.far
    ) {
      throw new Error("Scene environment.fog.near must be less than fog.far.");
    }
  };
  
  validateObjectDefinition = (definition) => {
    if (!definition) {
      throw new Error("GameObject definition is missing.");
    }

    if (definition.components && !Array.isArray(definition.components)) {
      throw new Error(`GameObject "${definition.name}" components must be an array.`);
    }

    if (definition.children && !Array.isArray(definition.children)) {
      throw new Error(`GameObject "${definition.name}" children must be an array.`);
    }

    if (definition.transform && typeof definition.transform !== "object") {
      throw new Error(`GameObject "${definition.name}" transform must be an object.`);
    }
  };

  validateSceneDefinition = (definition) => {
    if (!definition) {
      throw new Error("Scene definition is missing.");
    }

    if (!Array.isArray(definition.objects)) {
      throw new Error("Scene definition requires an objects array.");
    }

    if (definition.activeCamera && typeof definition.activeCamera !== "string") {
      throw new Error("Scene activeCamera must be an object id string.");
    }

    if (definition.backgroundColor) {
      this.validateColor(definition.backgroundColor, "backgroundColor");
    }

    if (definition.defaultTexture && typeof definition.defaultTexture !== "string") {
      throw new Error("Scene defaultTexture must be a string.");
    }

    if (definition.description && typeof definition.description !== "string") {
      throw new Error("Scene description must be a string.");
    }
  
    if (definition.environment) {
      this.validateEnvironment(definition.environment);
    }
  
    if (definition.name && typeof definition.name !== "string") {
      throw new Error("Scene name must be a string.");
    }
  };
  
  validateVec3 = (value, label) => {
    if (!Array.isArray(value) || value.length !== 3) {
      throw new Error(`Scene ${label} must be an array with 3 numbers.`);
    }
  
    value.forEach((item) => {
      if (typeof item !== "number") {
        throw new Error(`Scene ${label} values must be numbers.`);
      }
    });
  };
}