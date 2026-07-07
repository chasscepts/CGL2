export class VertexArray {
  constructor(gl) {
    this.destroyed = false;
    this.gl = gl;
    this.vertexArray = gl.createVertexArray();
  }

  addBuffer = (vertexBuffer, layout) => {
    const gl = this.gl;

    this.bind();
    vertexBuffer.bind();

    layout.elements.forEach((element) => {
      gl.enableVertexAttribArray(element.location);
      gl.vertexAttribPointer(
        element.location,
        element.size,
        element.type,
        element.normalized,
        layout.stride,
        element.offset,
      );
    });
  };

  addAttribute = (options) => {
    const gl = this.gl;

    this.bind();

    gl.enableVertexAttribArray(options.location);
    gl.vertexAttribPointer(
      options.location,
      options.size,
      options.type,
      options.normalized,
      options.stride,
      options.offset,
    );
  };

  bind = () => {
    if (this.destroyed || !this.vertexArray) {
      throw new Error("Cannot bind a destroyed VertexArray.");
    }
  
    this.gl.bindVertexArray(this.vertexArray);
  };

  destroy = () => {
    if (this.destroyed || !this.vertexArray) {
      return;
    }
  
    this.gl.deleteVertexArray(this.vertexArray);
    this.vertexArray = null;
    this.destroyed = true;
  };

  unbind = () => {
    this.gl.bindVertexArray(null);
  };
}