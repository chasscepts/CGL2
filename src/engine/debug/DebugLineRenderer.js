export class DebugLineRenderer {
  constructor(gl, shader) {
    this.gl = gl;
    this.lines = [];
    this.shader = shader;
    this.vertexArray = gl.createVertexArray();
    this.vertexBuffer = gl.createBuffer();
  }

  addBoundingBox = (box, color = [0, 1, 0]) => {
    const corners = box.getCorners();
  
    const edges = [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 4],
      [0, 4],
      [1, 5],
      [2, 6],
      [3, 7],
    ];
  
    edges.forEach((edge) => {
      this.addLine(
        corners[edge[0]],
        corners[edge[1]],
        color,
      );
    });
  };

  addBoundingSphere = (sphere, color = [1, 1, 0], segments = 32) => {
    this.addCircle(sphere.center, sphere.radius, "xy", color, segments);
    this.addCircle(sphere.center, sphere.radius, "xz", color, segments);
    this.addCircle(sphere.center, sphere.radius, "yz", color, segments);
  };

  addCircle = (center, radius, plane = "xy", color = [1, 1, 1], segments = 32) => {
    for (let index = 0; index < segments; index += 1) {
      const angleA = (index / segments) * Math.PI * 2;
      const angleB = ((index + 1) / segments) * Math.PI * 2;
      const pointA = [...center];
      const pointB = [...center];
  
      if (plane === "xy") {
        pointA[0] += Math.cos(angleA) * radius;
        pointA[1] += Math.sin(angleA) * radius;
        pointB[0] += Math.cos(angleB) * radius;
        pointB[1] += Math.sin(angleB) * radius;
      }
  
      if (plane === "xz") {
        pointA[0] += Math.cos(angleA) * radius;
        pointA[2] += Math.sin(angleA) * radius;
        pointB[0] += Math.cos(angleB) * radius;
        pointB[2] += Math.sin(angleB) * radius;
      }
  
      if (plane === "yz") {
        pointA[1] += Math.cos(angleA) * radius;
        pointA[2] += Math.sin(angleA) * radius;
        pointB[1] += Math.cos(angleB) * radius;
        pointB[2] += Math.sin(angleB) * radius;
      }
  
      this.addLine(pointA, pointB, color);
    }
  };

  addLine = (start, end, color = [1, 1, 1]) => {
    this.lines.push({
      color,
      end,
      start,
    });
  };
  
  clear = () => {
    this.lines = [];
  };

  createVertexData = () => {
    const data = [];
  
    this.lines.forEach((line) => {
      data.push(
        line.start[0],
        line.start[1],
        line.start[2],
        line.color[0],
        line.color[1],
        line.color[2],
        line.end[0],
        line.end[1],
        line.end[2],
        line.color[0],
        line.color[1],
        line.color[2],
      );
    });
  
    return new Float32Array(data);
  };

  destroy = () => {
    if (this.vertexArray) {
      this.gl.deleteVertexArray(this.vertexArray);
      this.vertexArray = null;
    }
  
    if (this.vertexBuffer) {
      this.gl.deleteBuffer(this.vertexBuffer);
      this.vertexBuffer = null;
    }
  
    this.lines = [];
    this.shader = null;
  };

  render = (camera) => {
    if (this.lines.length === 0) {
      return;
    }
  
    const gl = this.gl;
    const vertices = this.createVertexData();
    const floatSize = Float32Array.BYTES_PER_ELEMENT;
    const stride = 6 * floatSize;
  
    this.shader.bind();
    this.shader.setMat4("uView", camera.getViewMatrix());
    this.shader.setMat4("uProjection", camera.getProjectionMatrix());

    gl.bindVertexArray(this.vertexArray);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vertexBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.DYNAMIC_DRAW);
  
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, stride, 0);
  
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(
      1,
      3,
      gl.FLOAT,
      false,
      stride,
      3 * floatSize,
    );
  
    gl.drawArrays(gl.LINES, 0, this.lines.length * 2);
  
    gl.bindVertexArray(null);
  };
}
