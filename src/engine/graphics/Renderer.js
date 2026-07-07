export class Renderer {
  /**
   * @param {HTMLCanvasElement} canvas 
   */
  constructor(canvas) {
    this.canvas = canvas;
    this.clearColor = [0.08, 0.09, 0.12, 1.0];
    this.gl = canvas.getContext("webgl2");
    this.state = null;
    this.stats = {
      drawCalls: 0,
    };

    if (!this.gl) {
      throw new Error("WebGL2 is not supported in this browser.");
    }

    this.initializeState();
    this.resize();
  }

  applyDebugLineState = () => {
    this.applyRenderState(
      {
        blend: false,
        cullFace: false,
        depthTest: true,
        depthWrite: false,
      }, { force: true },
    );
  };

  applyRenderState = (state, options = {}) => {
    if (!state) {
      return;
    }
    
    const force = options.force ?? false;

    this.setDepthTest(state.depthTest, force);
    this.setDepthWrite(state.depthWrite, force);
    this.setCullFace(state.cullFace, force);
    this.setBlend(state.blend, force);
  };

  beginFrame = () => {
    this.stats.drawCalls = 0;
  };

  clear = () => {
    const gl = this.gl;

    gl.clearColor(
      this.clearColor[0],
      this.clearColor[1],
      this.clearColor[2],
      this.clearColor[3],
    );

    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  };

  drawArrays = (vertexArray, shader, vertexCount) => {
    const gl = this.gl;

    shader.bind();
    vertexArray.bind();

    gl.drawArrays(gl.TRIANGLES, 0, vertexCount);

    vertexArray.unbind();
  };

  drawCommand = (command) => {
    command.material.apply();
    command.material.applyUniformMap(command.uniforms);

    this.drawMesh(command.mesh, command.material);
  };

  drawElements = (vertexArray, indexBuffer, shader) => {
    const gl = this.gl;
  
    shader.bind();
    vertexArray.bind();
  
    gl.drawElements(gl.TRIANGLES, indexBuffer.count, indexBuffer.type, 0);
  
    vertexArray.unbind();
  };

  drawMesh = (mesh, material) => {
    const gl = this.gl;
    const shader = material.shader;
  
    this.applyRenderState(material.renderState);
  
    shader.bind();
    mesh.bind();
  
    if (mesh.hasIndices()) {
      gl.drawElements(
        gl.TRIANGLES,
        mesh.indexBuffer.count,
        mesh.indexBuffer.type,
        0,
      );
    } else {
      gl.drawArrays(gl.TRIANGLES, 0, mesh.vertexCount);
    }
  
    mesh.unbind();

    this.stats.drawCalls += 1;
  };
  
  enableDepthTest = () => {
    this.setDepthTest(true);
  };

  getStats = () => {
    return {
      drawCalls: this.stats.drawCalls,
    };
  };

  initializeState = () => {
    const gl = this.gl;
  
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LESS);
    gl.depthMask(true);
  
    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.BACK);
    gl.frontFace(gl.CCW);
  
    gl.disable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  
    this.state = {
      blend: false,
      cullFace: true,
      depthTest: true,
      depthWrite: true,
    };
  };

  resetState = () => {
    this.applyRenderState({
      blend: false,
      cullFace: true,
      depthTest: true,
      depthWrite: true,
    }, { force: true });
  };

  resize = () => {
    const canvas = this.canvas;
    const gl = this.gl;
    const height = Math.floor(canvas.clientHeight * window.devicePixelRatio);
    const width = Math.floor(canvas.clientWidth * window.devicePixelRatio);

    if (canvas.height === height && canvas.width === width) {
      return;
    }

    canvas.height = height;
    canvas.width = width;

    gl.viewport(0, 0, canvas.width, canvas.height);
  };

  setBlend = (enabled, force) => {
    const gl = this.gl;
  
    if (!force && this.state.blend === enabled) {
      return;
    }
  
    if (enabled) {
      gl.enable(gl.BLEND);
    } else {
      gl.disable(gl.BLEND);
    }
  
    this.state.blend = enabled;
  };

  setClearColor = (red, green, blue, alpha = 1.0) => {
    this.clearColor = [red, green, blue, alpha];
  };

  setCullFace = (enabled, force) => {
    const gl = this.gl;
  
    if (!force && this.state.cullFace === enabled) {
      return;
    }
  
    if (enabled) {
      gl.enable(gl.CULL_FACE);
    } else {
      gl.disable(gl.CULL_FACE);
    }
  
    this.state.cullFace = enabled;
  };

  setDepthTest = (enabled, force) => {
    const gl = this.gl;
  
    if (!force && this.state.depthTest === enabled) {
      return;
    }
  
    if (enabled) {
      gl.enable(gl.DEPTH_TEST);
    } else {
      gl.disable(gl.DEPTH_TEST);
    }
  
    this.state.depthTest = enabled;
  };

  setDepthWrite = (enabled, force) => {
    if (!force && this.state.depthWrite === enabled) {
      return;
    }

    this.gl.depthMask(enabled);
    this.state.depthWrite = enabled;
  };
}
