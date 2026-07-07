import { IndexBuffer } from "./IndexBuffer.js";
import { VertexArray } from "./VertexArray.js";
import { VertexBuffer } from "./VertexBuffer.js";
import { BoundingSphere } from "../math/BoundingSphere.js";
import { BoundingBox } from "../math/BoundingBox.js";

export class Mesh {
  constructor(gl, options) {
    if (!options.vertices) {
      throw new Error("Mesh requires vertices.");
    }

    if (!options.layout) {
      throw new Error("Mesh requires a buffer layout.");
    }

    /** @type {BoundingBox} */
    this.boundingBox = options.boundingBox ?? this.calculateBoundingBox(
      options.vertices,
      options.layout,
    );
    
    /** @type {BoundingSphere} */
    this.boundingSphere = options.boundingSphere ?? this.calculateBoundingSphere(
      this.boundingBox,
    );

    this.destroyed = false;
    this.gl = gl;
    this.indexBuffer = null;
    this.vertexArray = new VertexArray(gl);
    this.vertexBuffer = new VertexBuffer(gl, options.vertices);

    this.vertexArray.bind();

    if (options.indices) {
      this.indexBuffer = new IndexBuffer(gl, options.indices);
      this.indexBuffer.bind();
    }

    this.vertexArray.addBuffer(this.vertexBuffer, options.layout);
    this.vertexArray.unbind();
    this.vertexBuffer.unbind();

    this.vertexCount = options.vertexCount ?? this.calculateVertexCount(
      options.vertices,
      options.layout,
    );
  }

  bind = () => {
    this.vertexArray.bind();
  };

  calculateBoundingBox = (vertices, layout) => {
    const floatSize = Float32Array.BYTES_PER_ELEMENT;
    const stride = layout.stride / floatSize;
    const vertexCount = vertices.length / stride;
  
    let minX = Infinity;
    let minY = Infinity;
    let minZ = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    let maxZ = -Infinity;
  
    for (let index = 0; index < vertexCount; index += 1) {
      const offset = index * stride;
      const x = vertices[offset];
      const y = vertices[offset + 1];
      const z = vertices[offset + 2];
  
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      minZ = Math.min(minZ, z);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
      maxZ = Math.max(maxZ, z);
    }
  
    return new BoundingBox(
      [minX, minY, minZ],
      [maxX, maxY, maxZ],
    );
  };

  calculateBoundingSphere = (boundingBox) => {
    const center = boundingBox.getCenter();
    const size = boundingBox.getSize();
    const radius = Math.hypot(
      size[0],
      size[1],
      size[2],
    ) * 0.5;
  
    return new BoundingSphere(center, radius);
  };

  calculateBounds = (vertices, layout) => {
    const floatSize = Float32Array.BYTES_PER_ELEMENT;
    const stride = layout.stride / floatSize;
    const vertexCount = vertices.length / stride;
  
    let centerX = 0;
    let centerY = 0;
    let centerZ = 0;
  
    for (let index = 0; index < vertexCount; index += 1) {
      const offset = index * stride;
  
      centerX += vertices[offset];
      centerY += vertices[offset + 1];
      centerZ += vertices[offset + 2];
    }
  
    centerX /= vertexCount;
    centerY /= vertexCount;
    centerZ /= vertexCount;
  
    let radius = 0;
  
    for (let index = 0; index < vertexCount; index += 1) {
      const offset = index * stride;
      const x = vertices[offset] - centerX;
      const y = vertices[offset + 1] - centerY;
      const z = vertices[offset + 2] - centerZ;
      const distance = Math.hypot(x, y, z);
  
      radius = Math.max(radius, distance);
    }
  
    return new BoundingSphere(
      [centerX, centerY, centerZ],
      radius,
    );
  };

  calculateVertexCount = (vertices, layout) => {
    return vertices.byteLength / layout.stride;
  };

  destroy = () => {
    if (this.destroyed) {
      return;
    }

    if (this.vertexArray) {
      this.vertexArray.destroy();
      this.vertexArray = null;
    }
  
    if (this.vertexBuffer) {
      this.vertexBuffer.destroy();
      this.vertexBuffer = null;
    }
  
    if (this.indexBuffer) {
      this.indexBuffer.destroy();
      this.indexBuffer = null;
    }

    this.destroyed = true;
  };

  hasIndices = () => {
    return Boolean(this.indexBuffer);
  };

  unbind = () => {
    this.vertexArray.unbind();
  };
}
