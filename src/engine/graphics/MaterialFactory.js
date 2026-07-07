import { Material } from "./Material.js";
import { RenderState } from "./RenderState.js";

export const MaterialPresets = {
  DEBUG: "debug",
  LIGHT_VISUAL: "lightVisual",
  LIT: "lit",
  MATTE: "matte",
  PLASTIC: "plastic",
  RUBBER: "rubber",
  SHINY: "shiny",
  TRANSPARENT: "transparent",
  UNLIT: "unlit",
};

export class MaterialFactory {
  constructor(options) {
    if (!options.litShader) {
      throw new Error("MaterialFactory requires a lit shader.");
    }

    if (!options.unlitShader) {
      throw new Error("MaterialFactory requires an unlit shader.");
    }

    this.defaultTexture = options.defaultTexture ?? null;
    this.litShader = options.litShader;
    this.unlitShader = options.unlitShader;
  }

  createLit = (options = {}) => {
    const material = new Material({
      lighting: "lit",
      renderState: options.renderState ?? RenderState.opaque(),
      shader: this.litShader,
    });

    material.setFloat("uAlpha", options.alpha ?? 1.0);

    material.setFloat("uBrightness", options.brightness ?? 1.0);
    material.setFloat("uShininess", options.shininess ?? 32.0);
    material.setFloat("uSpecularStrength", options.specularStrength ?? 0.5);

    material.setBool("uFogEnabled", false);
    material.setFloat("uFogFar", 50.0);
    material.setFloat("uFogNear", 10.0);
    material.setVec3("uFogColor", [0.08, 0.09, 0.12]);

    material.setVec3(
      "uSpecularColor",
      options.specularColor ?? [1.0, 1.0, 1.0],
    );

    material.setVec3(
      "uTint",
      options.tint ?? [1.0, 1.0, 1.0],
    );

    material.setTexture(
      "uTexture",
      this.getTexture(options.texture),
    );

    return material;
  };

  createUnlit = (options = {}) => {
    const material = new Material({
      lighting: "unlit",
      renderState: options.renderState ?? RenderState.opaque(),
      shader: this.unlitShader,
    });

    material.setFloat("uBrightness", options.brightness ?? 1.0);

    material.setVec3(
      "uTint",
      options.tint ?? [1.0, 1.0, 1.0],
    );

    material.setTexture(
      "uTexture",
      this.getTexture(options.texture),
    );

    return material;
  };

  getTexture = (texture) => {
    const resolvedTexture = texture ?? this.defaultTexture;

    if (!resolvedTexture) {
      throw new Error("MaterialFactory requires a texture or defaultTexture.");
    }

    return resolvedTexture;
  };

  createMatte = (options = {}) => {
    return this.createLit({
      brightness: options.brightness ?? 1.0,
      shininess: options.shininess ?? 8.0,
      specularColor: options.specularColor ?? [1.0, 1.0, 1.0],
      specularStrength: options.specularStrength ?? 0.05,
      texture: options.texture,
      tint: options.tint ?? [1.0, 1.0, 1.0],
    });
  };
  
  createShiny = (options = {}) => {
    return this.createLit({
      brightness: options.brightness ?? 1.0,
      shininess: options.shininess ?? 96.0,
      specularColor: options.specularColor ?? [1.0, 1.0, 1.0],
      specularStrength: options.specularStrength ?? 1.0,
      texture: options.texture,
      tint: options.tint ?? [1.0, 1.0, 1.0],
    });
  };
  
  createDebug = (options = {}) => {
    return this.createUnlit({
      brightness: options.brightness ?? 2.0,
      texture: options.texture,
      tint: options.tint ?? [1.0, 0.0, 1.0],
    });
  };
  
  createFromPreset = (preset, options = {}) => {
    if (preset === MaterialPresets.DEBUG) {
      return this.createDebug(options);
    }

    if (preset === MaterialPresets.LIGHT_VISUAL) {
      return this.createLightVisual(options);
    }
  
    if (preset === MaterialPresets.LIT) {
      return this.createLit(options);
    }
  
    if (preset === MaterialPresets.MATTE) {
      return this.createMatte(options);
    }
  
    if (preset === MaterialPresets.PLASTIC) {
      return this.createPlastic(options);
    }
  
    if (preset === MaterialPresets.RUBBER) {
      return this.createRubber(options);
    }
  
    if (preset === MaterialPresets.SHINY) {
      return this.createShiny(options);
    }

    if (preset === MaterialPresets.TRANSPARENT) {
      return this.createTransparent(options);
    }
  
    if (preset === MaterialPresets.UNLIT) {
      return this.createUnlit(options);
    }
  
    throw new Error(`Unknown material preset: ${preset}`);
  };

  createLightVisual = (options = {}) => {
    return this.createUnlit({
      brightness: options.brightness ?? 4.0,
      texture: options.texture,
      tint: options.tint ?? [1.0, 0.85, 0.4],
    });
  };

  createPlastic = (options = {}) => {
    return this.createLit({
      brightness: options.brightness ?? 1.0,
      shininess: options.shininess ?? 48.0,
      specularColor: options.specularColor ?? [1.0, 1.0, 1.0],
      specularStrength: options.specularStrength ?? 0.45,
      texture: options.texture,
      tint: options.tint ?? [1.0, 1.0, 1.0],
    });
  };

  createRubber = (options = {}) => {
    return this.createLit({
      brightness: options.brightness ?? 0.9,
      shininess: options.shininess ?? 4.0,
      specularColor: options.specularColor ?? [1.0, 1.0, 1.0],
      specularStrength: options.specularStrength ?? 0.02,
      texture: options.texture,
      tint: options.tint ?? [0.05, 0.05, 0.05],
    });
  };

  createTransparent = (options = {}) => {
    const material = this.createLit({
      ...options,
      renderState: RenderState.transparent(),
    });
  
    material.setFloat("uAlpha", options.alpha ?? 0.5);
  
    return material;
  };

  setDefaultTexture = (texture) => {
    this.defaultTexture = texture;
  };
}
