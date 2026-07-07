export class Shader {
  constructor(gl, vertexSource, fragmentSource) {
    this.destroyed = false;
    this.gl = gl;
    this.program = this.createProgram(vertexSource, fragmentSource);
    this.uniformLocations = new Map();
  }

  bind = () => {
    if (this.destroyed || !this.program) {
      throw new Error("Cannot bind a destroyed Shader.");
    }
  
    this.gl.useProgram(this.program);
  };

  createProgram = (vertexSource, fragmentSource) => {
    const gl = this.gl;
    const fragmentShader = this.createShader(gl.FRAGMENT_SHADER, fragmentSource);
    const program = gl.createProgram();
    const vertexShader = this.createShader(gl.VERTEX_SHADER, vertexSource);

    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);

    const linked = gl.getProgramParameter(program, gl.LINK_STATUS);

    if (!linked) {
      const info = gl.getProgramInfoLog(program);

      gl.deleteProgram(program);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);

      throw new Error(`Program link failed: ${info}`);
    }

    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);

    return program;
  };

  createShader = (type, source) => {
    const gl = this.gl;
    const shader = gl.createShader(type);

    gl.shaderSource(shader, source);
    gl.compileShader(shader);

    const compiled = gl.getShaderParameter(shader, gl.COMPILE_STATUS);

    if (!compiled) {
      const info = gl.getShaderInfoLog(shader);

      gl.deleteShader(shader);

      throw new Error(`Shader compile failed: ${info}`);
    }

    return shader;
  };

  destroy = () => {
    if (this.destroyed || !this.program) {
      return;
    }
  
    this.gl.deleteProgram(this.program);
    this.program = null;
    this.destroyed = true;
    this.uniformLocations.clear();
  };

  getUniformLocation = (name) => {
    if (this.uniformLocations.has(name)) {
      return this.uniformLocations.get(name);
    }

    const location = this.gl.getUniformLocation(this.program, name);

    if (location === null) {
      console.warn(`Uniform "${name}" was not found.`);
    }

    this.uniformLocations.set(name, location);

    return location;
  };

  setBool = (name, value) => {
    const location = this.getUniformLocation(name);
  
    if (location === null) {
      return;
    }
  
    this.bind();
    this.gl.uniform1i(location, value ? 1 : 0);
  };

  setFloat = (name, value) => {
    const location = this.getUniformLocation(name);

    if (location === null) {
      return;
    }

    this.bind();
    this.gl.uniform1f(location, value);
  };

  setInt = (name, value) => {
    const location = this.getUniformLocation(name);
  
    if (location === null) {
      return;
    }
  
    this.bind();
    this.gl.uniform1i(location, value);
  };

  setVec3 = (name, value) => {
    const location = this.getUniformLocation(name);
  
    if (location === null) {
      return;
    }
  
    this.bind();
    this.gl.uniform3fv(location, value);
  };

  setMat4 = (name, value) => {
    const location = this.getUniformLocation(name);
  
    if (location === null) {
      return;
    }
  
    this.bind();
    this.gl.uniformMatrix4fv(location, false, value);
  };

  setVec4 = (name, value) => {
    const location = this.getUniformLocation(name);
  
    if (location === null) {
      return;
    }
  
    this.bind();
    this.gl.uniform4fv(location, value);
  };

  unbind = () => {
    this.gl.useProgram(null);
  };
}