#version 300 es

layout(location = 0) in vec3 aPosition;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec3 aColor;
layout(location = 3) in vec2 aUv;

uniform mat4 uModel;
uniform mat4 uView;
uniform mat4 uProjection;

out vec3 vColor;
out vec2 vUv;

void main() {
  vColor = aColor;
  vUv = aUv;

  gl_Position = uProjection * uView * uModel * vec4(aPosition, 1.0);
}