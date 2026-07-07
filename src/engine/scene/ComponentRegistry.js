export class ComponentRegistry {
  constructor() {
    this.factories = new Map();
  }

  clear = () => {
    this.factories.clear();
  };

  create = (type, context, definition) => {
    const factory = this.factories.get(type);

    if (!factory) {
      throw new Error(`Unknown component type: ${type}`);
    }

    return factory(context, definition);
  };

  has = (type) => {
    return this.factories.has(type);
  };

  list = () => {
    return [...this.factories.keys()];
  };

  register = (type, factory) => {
    if (!type) {
      throw new Error("Component type is required.");
    }

    if (typeof factory !== "function") {
      throw new Error(`Component factory "${type}" must be a function.`);
    }

    if (this.factories.has(type)) {
      throw new Error(`Component factory "${type}" is already registered.`);
    }

    this.factories.set(type, factory);
  };

  registerMany = (factories) => {
    Object.entries(factories).forEach(([type, factory]) => {
      this.register(type, factory);
    });
  };

  replace = (type, factory) => {
    if (!type) {
      throw new Error("Component type is required.");
    }
  
    if (typeof factory !== "function") {
      throw new Error(`Component factory "${type}" must be a function.`);
    }
  
    this.factories.set(type, factory);
  };

  unregister = (type) => {
    this.factories.delete(type);
  };
}
