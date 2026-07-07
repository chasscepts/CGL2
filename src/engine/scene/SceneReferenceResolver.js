export class SceneReferenceResolver {
  constructor() {
    this.objects = new Map();
  }

  clear = () => {
    this.objects.clear();
  };

  getObject = (id) => {
    if (!this.objects.has(id)) {
      throw new Error(`Scene object reference "${id}" was not found.`);
    }

    return this.objects.get(id);
  };

  hasObject = (id) => {
    return this.objects.has(id);
  };

  registerObject = (id, gameObject) => {
    if (!id) {
      return;
    }

    if (this.objects.has(id)) {
      throw new Error(`Duplicate scene object id: "${id}".`);
    }

    this.objects.set(id, gameObject);
  };

  tryGetObject = (id) => {
    return this.objects.get(id) ?? null;
  };
}
