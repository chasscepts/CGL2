import { RenderState } from "./RenderState.js";

export class Material {
  constructor(options) {
    if (!options.shader) {
      throw new Error("Material requires a shader.");
    }

    this.lighting = options.lighting ?? "lit";
    this.renderState = options.renderState ?? RenderState.opaque();
    this.shader = options.shader;
    this.textures = new Map();
    this.uniforms = new Map();
  }

  apply = () => {
    this.shader.bind();
  
    let textureSlot = 0;
  
    this.textures.forEach((texture, name) => {
      texture.bind(textureSlot);
      this.shader.setInt(name, textureSlot);
  
      textureSlot += 1;
    });
  
    this.applyUniformMap(this.uniforms);
  };

  applyUniform = (name, uniform) => {
    if (uniform.type === "bool") {
      this.shader.setBool(name, uniform.value);
    }
  
    if (uniform.type === "float") {
      this.shader.setFloat(name, uniform.value);
    }
  
    if (uniform.type === "int") {
      this.shader.setInt(name, uniform.value);
    }
  
    if (uniform.type === "mat4") {
      this.shader.setMat4(name, uniform.value);
    }
  
    if (uniform.type === "vec3") {
      this.shader.setVec3(name, uniform.value);
    }
  
    if (uniform.type === "vec4") {
      this.shader.setVec4(name, uniform.value);
    }
  };

  applyUniformMap = (uniforms) => {
    uniforms.forEach((uniform, name) => {
      this.applyUniform(name, uniform);
    });
  };

  clone = () => {
    const material = new Material({
      lighting: this.lighting,
      renderState: this.renderState.clone(),
      shader: this.shader,
    });
  
    this.uniforms.forEach((entry, name) => {
      material.uniforms.set(name, {
        type: entry.type,
        value: Array.isArray(entry.value) ? [...entry.value] : entry.value,
      });
    });

    this.textures.forEach((texture, name) => {
      material.textures.set(name, texture);
    });
  
    return material;
  };

  destroy = () => {
    this.shader = null;
    this.textures.clear();
    this.uniforms.clear();
  };

  setBool = (name, value) => {
    this.uniforms.set(name, {
      type: "bool",
      value,
    });
  };
  
  setDoubleSided = () => {
    this.renderState = RenderState.doubleSided();
  };
  
  setFloat = (name, value) => {
    this.uniforms.set(name, {
      type: "float",
      value,
    });
  };

  setInt = (name, value) => {
    this.uniforms.set(name, {
      type: "int",
      value,
    });
  };

  setMat4 = (name, value) => {
    this.uniforms.set(name, {
      type: "mat4",
      value,
    });
  };

  setOpaque = () => {
    this.renderState = RenderState.opaque();
  };
  
  setRenderState = (renderState) => {
    this.renderState = renderState;
  };
  
  setTexture = (name, texture) => {
    this.textures.set(name, texture);
  };

  setTransparent = () => {
    this.renderState = RenderState.transparent();
  };

  setVec3 = (name, value) => {
    this.uniforms.set(name, {
      type: "vec3",
      value,
    });
  };

  setVec4 = (name, value) => {
    this.uniforms.set(name, {
      type: "vec4",
      value,
    });
  };
}