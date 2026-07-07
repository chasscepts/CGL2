export class SceneResourceTracker {
  constructor() {
    this.materials = new Set();
    this.meshes = new Set();
    this.shaders = new Set();
    this.textures = new Set();
  }

  clear = () => {
    this.materials.clear();
    this.meshes.clear();
    this.shaders.clear();
    this.textures.clear();
  };

  toObject = () => {
    return {
      materials: [...this.materials],
      meshes: [...this.meshes],
      shaders: [...this.shaders],
      textures: [...this.textures],
    };
  };

  trackMaterial = (name) => {
    this.materials.add(name);
  };

  trackMesh = (name) => {
    this.meshes.add(name);
  };

  trackShader = (name) => {
    this.shaders.add(name);
  };

  trackTexture = (name) => {
    this.textures.add(name);
  };
}