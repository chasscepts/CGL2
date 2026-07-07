export class RenderCommand {
  constructor(options) {
    this.distanceToCamera = options.distanceToCamera ?? 0;
    this.gameObject = options.gameObject;
    this.material = options.material;
    this.mesh = options.mesh;
    this.uniforms = options.uniforms ?? new Map();
  }

  getQueue = () => {
    return this.material.renderState.queue;
  };
}
