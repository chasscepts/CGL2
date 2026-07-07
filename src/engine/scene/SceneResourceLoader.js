import { AssetLoader } from "../assets/AssetLoader.js";
import { RenderState } from "../graphics/RenderState.js";
import { Texture2D } from "../graphics/Texture2D.js";
import { SceneResourceTracker } from "./SceneResourceTracker.js";

export class SceneResourceLoader {
  constructor(options) {
    if (!options.gl) {
      throw new Error("SceneResourceLoader requires gl.");
    }

    if (!options.materialFactory) {
      throw new Error("SceneResourceLoader requires a materialFactory.");
    }

    if (!options.resources) {
      throw new Error("SceneResourceLoader requires resources.");
    }

    this.gl = options.gl;
    this.materialFactory = options.materialFactory;
    this.resources = options.resources;
  }

  createMaterial = (definition) => {
    const preset = definition.preset ?? "lit";
    const renderState = this.createRenderState(definition);
    const texture = definition.texture
      ? this.resources.getTexture(definition.texture)
      : undefined;

    return this.materialFactory.createFromPreset(preset, {
      alpha: definition.alpha,
      brightness: definition.brightness,
      renderState,
      shininess: definition.shininess,
      specularColor: definition.specularColor,
      specularStrength: definition.specularStrength,
      texture,
      tint: definition.tint,
    });
  };

  createRenderState = (definition) => {
    if (!definition.renderState) {
      return undefined;
    }
  
    return new RenderState({
      blend: definition.renderState.blend,
      cullFace: definition.renderState.cullFace,
      depthTest: definition.renderState.depthTest,
      depthWrite: definition.renderState.depthWrite,
      queue: definition.renderState.queue,
    });
  };

  load = async (definition) => {
    const resources = definition.resources ?? {};
    const tracker = new SceneResourceTracker();
  
    this.validateResources(resources);
  
    await this.loadTextures(resources.textures ?? {}, tracker);
    this.setDefaultTexture(definition);
    this.loadMaterials(resources.materials ?? {}, tracker);
  
    return tracker;
  };

  loadMaterials = (materials, tracker) => {
    Object.entries(materials).forEach(([name, definition]) => {
      this.validateMaterial(name, definition);
  
      if (this.resources.hasMaterial(name) && definition.mode !== "replace") {
        return;
      }
  
      const material = this.createMaterial(definition);
  
      if (definition.mode === "replace") {
        this.resources.replaceMaterial(name, material);
        tracker.trackMaterial(name);
  
        return;
      }
  
      this.resources.setMaterial(name, material);
      tracker.trackMaterial(name);
    });
  };

  loadTextures = async (textures, tracker) => {
    const entries = Object.entries(textures);
  
    await Promise.all(
      entries.map(async ([name, url]) => {
        this.validateTexture(name, url);
  
        if (this.resources.hasTexture(name)) {
          return;
        }
  
        const image = await AssetLoader.loadImage(url);
        const texture = Texture2D.fromImage(this.gl, image);
  
        this.resources.setTexture(name, texture);
        tracker.trackTexture(name);
      }),
    );
  };

  setDefaultTexture = (definition) => {
    let textureName = definition.defaultTexture;
    let texture = null;

    if (textureName) {
      texture = this.resources.tryGetTexture(textureName);

      if (!texture) {
        throw new Error(`Failed to set default texture. Texture "${textureName}" not found.`);
      }
    } else {
      texture = this.resources.tryGetTexture("white");
    }

    if (texture) {
      this.materialFactory.setDefaultTexture(texture);
    }
  };

  unload = (tracker) => {
    if (!tracker) {
      return;
    }
  
    tracker.materials.forEach((name) => {
      this.resources.destroyMaterial(name);
    });
  
    tracker.textures.forEach((name) => {
      this.resources.destroyTexture(name);
    });
  
    tracker.clear();
  };

  validateMaterial = (name, definition) => {
    if (!name) {
      throw new Error("Material resource requires a name.");
    }

    if (!definition || typeof definition !== "object") {
      throw new Error(`Material resource "${name}" must be an object.`);
    }

    if (definition.renderState) {
      this.validateRenderState(definition.renderState, name);
    }

    if (definition.texture && !this.resources.hasTexture(definition.texture)) {
      throw new Error(
        `Material resource "${name}" references missing texture "${definition.texture}".`,
      );
    }
  };

  validateRenderState = (renderState, materialName) => {
    if (typeof renderState !== "object") {
      throw new Error(
        `Material resource "${materialName}" renderState must be an object.`,
      );
    }
  
    [
      "blend",
      "cullFace",
      "depthTest",
      "depthWrite",
    ].forEach((key) => {
      if (
        renderState[key] !== undefined &&
        typeof renderState[key] !== "boolean"
      ) {
        throw new Error(
          `Material resource "${materialName}" renderState.${key} must be a boolean.`,
        );
      }
    });

    if (
      renderState.queue !== undefined &&
      typeof renderState.queue !== "number"
    ) {
      throw new Error(
        `Material resource "${materialName}" renderState.queue must be a number.`,
      );
    }
  };

  validateResources = (resources) => {
    if (resources.textures && typeof resources.textures !== "object") {
      throw new Error("Scene resources.textures must be an object.");
    }

    if (resources.materials && typeof resources.materials !== "object") {
      throw new Error("Scene resources.materials must be an object.");
    }
  };

  validateTexture = (name, url) => {
    if (!name) {
      throw new Error("Texture resource requires a name.");
    }

    if (typeof url !== "string") {
      throw new Error(`Texture resource "${name}" must be a URL string.`);
    }
  };
}
