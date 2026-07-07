export class VertexBuffer {
  /**
   * @param {WebGL2RenderingContext} gl 
   * @param {Float32Array | Uint16Array | Uint8Array} data 
   * @param {GLenum} usage 
   */
  constructor(gl, data, usage = gl.STATIC_DRAW) {
    this.buffer = gl.createBuffer();
    this.destroyed = false;
    this.gl = gl;

    this.bind();
    gl.bufferData(gl.ARRAY_BUFFER, data, usage);
  }

  bind = () => {
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.buffer);
  };

  destroy = () => {
    if (this.destroyed || !this.buffer) {
      return;
    }
  
    this.gl.deleteBuffer(this.buffer);
    this.buffer = null;
    this.destroyed = true;
  };

  unbind = () => {
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, null);
  };
}
