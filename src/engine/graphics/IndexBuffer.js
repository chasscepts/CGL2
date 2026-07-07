export class IndexBuffer {
  /**
   * @param {WebGL2RenderingContext} gl 
   * @param {Float32Array | Uint16Array | Uint8Array} data 
   * @param {GLenum} usage 
   */
  constructor(gl, data, usage = gl.STATIC_DRAW) {
    if (!data) {
      throw new Error("IndexBuffer requires data.");
    }

    this.buffer = gl.createBuffer();
    this.count = data.length;
    this.destroyed = false;
    this.gl = gl;
    this.type = this.getIndexType(data);

    this.bind();
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, data, usage);
  }

  bind = () => {
    this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER, this.buffer);
  };

  destroy = () => {
    if (this.destroyed || !this.buffer) {
      return;
    }
  
    this.gl.deleteBuffer(this.buffer);
    this.buffer = null;
    this.destroyed = true;
  };

  getIndexType = (data) => {
    if (data instanceof Uint16Array) {
      return this.gl.UNSIGNED_SHORT;
    }

    if (data instanceof Uint32Array) {
      return this.gl.UNSIGNED_INT;
    }

    if (data instanceof Uint8Array) {
      return this.gl.UNSIGNED_BYTE;
    }

    throw new Error("Unsupported index buffer type.");
  };

  unbind = () => {
    this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER, null);
  };
}
