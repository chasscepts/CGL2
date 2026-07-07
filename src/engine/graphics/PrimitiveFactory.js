import { BufferLayout } from "./BufferLayout.js";
import { Mesh } from "./Mesh.js";

export class PrimitiveFactory {
  static createDefaultLayout = (gl) => {
    return new BufferLayout([
      {
        location: 0,
        name: "aPosition",
        size: 3,
        type: gl.FLOAT,
      },
      {
        location: 1,
        name: "aNormal",
        size: 3,
        type: gl.FLOAT,
      },
      {
        location: 2,
        name: "aColor",
        size: 3,
        type: gl.FLOAT,
      },
      {
        location: 3,
        name: "aUv",
        size: 2,
        type: gl.FLOAT,
      },
    ]);
  };

  static createCube = (gl, options = {}) => {
    const color = options.color ?? [1, 1, 1];
    const indices = new Uint16Array([
       0,  1,  2,   0,  2,  3,
       4,  5,  6,   4,  6,  7,
       8,  9, 10,   8, 10, 11,
      12, 13, 14,  12, 14, 15,
      16, 17, 18,  16, 18, 19,
      20, 21, 22,  20, 22, 23,
    ]);
  
    const layout = PrimitiveFactory.createDefaultLayout(gl);
  
    const vertices = new Float32Array([
      // front face
      -0.5, -0.5,  0.5,   0, 0, 1,   color[0], color[1], color[2],   0, 0,
       0.5, -0.5,  0.5,   0, 0, 1,   color[0], color[1], color[2],   1, 0,
       0.5,  0.5,  0.5,   0, 0, 1,   color[0], color[1], color[2],   1, 1,
      -0.5,  0.5,  0.5,   0, 0, 1,   color[0], color[1], color[2],   0, 1,
  
      // back face
       0.5, -0.5, -0.5,   0, 0, -1,   color[0], color[1], color[2],   0, 0,
      -0.5, -0.5, -0.5,   0, 0, -1,   color[0], color[1], color[2],   1, 0,
      -0.5,  0.5, -0.5,   0, 0, -1,   color[0], color[1], color[2],   1, 1,
       0.5,  0.5, -0.5,   0, 0, -1,   color[0], color[1], color[2],   0, 1,
  
      // left face
      -0.5, -0.5, -0.5,  -1, 0, 0,   color[0], color[1], color[2],   0, 0,
      -0.5, -0.5,  0.5,  -1, 0, 0,   color[0], color[1], color[2],   1, 0,
      -0.5,  0.5,  0.5,  -1, 0, 0,   color[0], color[1], color[2],   1, 1,
      -0.5,  0.5, -0.5,  -1, 0, 0,   color[0], color[1], color[2],   0, 1,
  
      // right face
       0.5, -0.5,  0.5,   1, 0, 0,   color[0], color[1], color[2],   0, 0,
       0.5, -0.5, -0.5,   1, 0, 0,   color[0], color[1], color[2],   1, 0,
       0.5,  0.5, -0.5,   1, 0, 0,   color[0], color[1], color[2],   1, 1,
       0.5,  0.5,  0.5,   1, 0, 0,   color[0], color[1], color[2],   0, 1,
  
      // top face
      -0.5,  0.5,  0.5,   0, 1, 0,   color[0], color[1], color[2],   0, 0,
       0.5,  0.5,  0.5,   0, 1, 0,   color[0], color[1], color[2],   1, 0,
       0.5,  0.5, -0.5,   0, 1, 0,   color[0], color[1], color[2],   1, 1,
      -0.5,  0.5, -0.5,   0, 1, 0,   color[0], color[1], color[2],   0, 1,
  
      // bottom face
      -0.5, -0.5, -0.5,   0, -1, 0,   color[0], color[1], color[2],   0, 0,
       0.5, -0.5, -0.5,   0, -1, 0,   color[0], color[1], color[2],   1, 0,
       0.5, -0.5,  0.5,   0, -1, 0,   color[0], color[1], color[2],   1, 1,
      -0.5, -0.5,  0.5,   0, -1, 0,   color[0], color[1], color[2],   0, 1,
    ]);
  
    return new Mesh(gl, {
      indices,
      layout,
      vertices,
    });
  };

  static createPlane = (gl, options = {}) => {
    const color = options.color ?? [1, 1, 1];
    const size = options.size ?? 1;
    const halfSize = size / 2;
    const uvScale = options.uvScale ?? 1;
  
    const indices = new Uint16Array([
      0, 2, 1,
      0, 3, 2,
    ]);
  
    const layout = PrimitiveFactory.createDefaultLayout(gl);
  
    const vertices = new Float32Array([
      -halfSize, 0, -halfSize,   0, 1, 0,   color[0], color[1], color[2],   0, 0,
       halfSize, 0, -halfSize,   0, 1, 0,   color[0], color[1], color[2],   uvScale, 0,
       halfSize, 0,  halfSize,   0, 1, 0,   color[0], color[1], color[2],   uvScale, uvScale,
      -halfSize, 0,  halfSize,   0, 1, 0,   color[0], color[1], color[2],   0, uvScale,
    ]);
  
    return new Mesh(gl, {
      indices,
      layout,
      vertices,
    });
  };

  static createQuad = (gl, options = {}) => {
    const color = options.color ?? [1, 1, 1];
    const size = options.size ?? 1;
    const halfSize = size / 2;
    const uvScale = options.uvScale ?? 1;
  
    const indices = new Uint16Array([
      0, 1, 2,
      0, 2, 3,
    ]);
  
    const layout = PrimitiveFactory.createDefaultLayout(gl);
  
    const vertices = new Float32Array([
      -halfSize, -halfSize, 0,   0, 0, 1,   color[0], color[1], color[2],   0, 0,
       halfSize, -halfSize, 0,   0, 0, 1,   color[0], color[1], color[2],   uvScale, 0,
       halfSize,  halfSize, 0,   0, 0, 1,   color[0], color[1], color[2],   uvScale, uvScale,
      -halfSize,  halfSize, 0,   0, 0, 1,   color[0], color[1], color[2],   0, uvScale,
    ]);
  
    return new Mesh(gl, {
      indices,
      layout,
      vertices,
    });
  };
}