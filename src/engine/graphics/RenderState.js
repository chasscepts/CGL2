import { RenderQueue } from "./RenderQueue.js";

export class RenderState {
  constructor(options = {}) {
    this.blend = options.blend ?? false;
    this.cullFace = options.cullFace ?? true;
    this.depthTest = options.depthTest ?? true;
    this.depthWrite = options.depthWrite ?? true;
    this.queue = options.queue ?? RenderQueue.opaque;
  }

  clone = () => {
    return new RenderState({
      blend: this.blend,
      cullFace: this.cullFace,
      depthTest: this.depthTest,
      depthWrite: this.depthWrite,
      queue: this.queue,
    });
  };

  static doubleSided = () => {
    return new RenderState({
      blend: false,
      cullFace: false,
      depthTest: true,
      depthWrite: true,
      queue: RenderQueue.opaque,
    });
  };

  static opaque = () => {
    return new RenderState({
      blend: false,
      cullFace: true,
      depthTest: true,
      depthWrite: true,
      queue: RenderQueue.opaque,
    });
  };

  static overlay = () => {
    return new RenderState({
      blend: true,
      cullFace: false,
      depthTest: false,
      depthWrite: false,
      queue: RenderQueue.overlay,
    });
  };

  static transparent = () => {
    return new RenderState({
      blend: true,
      cullFace: true,
      depthTest: true,
      depthWrite: false,
      queue: RenderQueue.transparent,
    });
  };
}
