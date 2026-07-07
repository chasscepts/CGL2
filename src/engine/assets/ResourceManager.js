export class ResourceManager {
  constructor() {
    this.materials = new Map();
    this.meshes = new Map();
    this.shaders = new Map();
    this.textures = new Map();
  }

  clear = () => {
    this.materials.clear();
    this.meshes.clear();
    this.shaders.clear();
    this.textures.clear();
  };

  get = (registry, type, name) => {
    if (!registry.has(name)) {
      throw new Error(`${type} resource "${name}" was not found.`);
    }
  
    return registry.get(name);
  };

  destroyAll = () => {
    this.materials.forEach((material) => {
      this.destroyResource(material);
    });
  
    this.meshes.forEach((mesh) => {
      this.destroyResource(mesh);
    });
  
    this.textures.forEach((texture) => {
      this.destroyResource(texture);
    });
  
    this.shaders.forEach((shader) => {
      this.destroyResource(shader);
    });
  
    this.clear();
  };

  destroyMaterial = (name) => {
    const material = this.removeMaterial(name);
  
    this.destroyResource(material);
  };
  
  destroyMesh = (name) => {
    const mesh = this.removeMesh(name);
  
    this.destroyResource(mesh);
  };
  
  destroyResource = (resource) => {
    if (!resource) {
      return;
    }
  
    if (typeof resource.destroy !== "function") {
      return;
    }
  
    resource.destroy();
  };

  destroyShader = (name) => {
    const shader = this.removeShader(name);
  
    this.destroyResource(shader);
  };
  
  destroyTexture = (name) => {
    const texture = this.removeTexture(name);
  
    this.destroyResource(texture);
  };

  getMaterial = (name) => {
    return this.get(this.materials, "Material", name);
  };
  
  getMesh = (name) => {
    return this.get(this.meshes, "Mesh", name);
  };
  
  getShader = (name) => {
    return this.get(this.shaders, "Shader", name);
  };

  getStats = () => {
    return {
      materialCount: this.materials.size,
      meshCount: this.meshes.size,
      shaderCount: this.shaders.size,
      textureCount: this.textures.size,
    };
  };
  
  getTexture = (name) => {
    return this.get(this.textures, "Texture", name);
  };

  hasMaterial = (name) => {
    return this.materials.has(name);
  };
  
  hasMesh = (name) => {
    return this.meshes.has(name);
  };
  
  hasShader = (name) => {
    return this.shaders.has(name);
  };
  
  hasTexture = (name) => {
    return this.textures.has(name);
  };

  list = () => {
    return {
      materials: [...this.materials.keys()],
      meshes: [...this.meshes.keys()],
      shaders: [...this.shaders.keys()],
      textures: [...this.textures.keys()],
    };
  };
  
  register = (registry, type, name, resource) => {
    if (!name) {
      throw new Error(`${type} resource requires a name.`);
    }
  
    if (!resource) {
      throw new Error(`${type} resource "${name}" is invalid.`);
    }
  
    if (registry.has(name)) {
      throw new Error(`${type} resource "${name}" is already registered.`);
    }
  
    registry.set(name, resource);
  
    return resource;
  };

  remove = (registry, type, name) => {
    if (!registry.has(name)) {
      return null;
    }
  
    const resource = registry.get(name);
  
    registry.delete(name);
  
    return resource;
  };

  removeMaterial = (name) => {
    return this.remove(this.materials, "Material", name);
  };
  
  removeMesh = (name) => {
    return this.remove(this.meshes, "Mesh", name);
  };
  
  removeShader = (name) => {
    return this.remove(this.shaders, "Shader", name);
  };
  
  removeTexture = (name) => {
    return this.remove(this.textures, "Texture", name);
  };

  replace = (registry, type, name, resource, options = {}) => {
    if (!registry.has(name)) {
      return this.register(registry, type, name, resource);
    }
  
    const oldResource = registry.get(name);
  
    if (options.destroyOld ?? true) {
      this.destroyResource(oldResource);
    }
  
    registry.set(name, resource);
  
    return resource;
  };

  replaceMaterial = (name, material, options = {}) => {
    return this.replace(this.materials, "Material", name, material, options);
  };
  
  replaceMesh = (name, mesh, options = {}) => {
    return this.replace(this.meshes, "Mesh", name, mesh, options);
  };
  
  replaceShader = (name, shader, options = {}) => {
    return this.replace(this.shaders, "Shader", name, shader, options);
  };
  
  replaceTexture = (name, texture, options = {}) => {
    return this.replace(this.textures, "Texture", name, texture, options);
  };

  setMaterial = (name, material) => {
    return this.register(this.materials, "Material", name, material);
  };
  
  setMesh = (name, mesh) => {
    return this.register(this.meshes, "Mesh", name, mesh);
  };
  
  setShader = (name, shader) => {
    return this.register(this.shaders, "Shader", name, shader);
  };
  
  setTexture = (name, texture) => {
    return this.register(this.textures, "Texture", name, texture);
  };

  tryGet = (registry, name) => {
    return registry.get(name) ?? null;
  };

  tryGetMaterial = (name) => {
    return this.tryGet(this.materials, name);
  };
  
  tryGetMesh = (name) => {
    return this.tryGet(this.meshes, name);
  };
  
  tryGetShader = (name) => {
    return this.tryGet(this.shaders, name);
  };
  
  tryGetTexture = (name) => {
    return this.tryGet(this.textures, name);
  };
}
