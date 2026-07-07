#version 300 es

precision highp float;

in vec3 vColor;
in vec2 vUv;

uniform float uBrightness;
uniform sampler2D uTexture;
uniform vec3 uTint;

out vec4 outColor;

void main() {
  vec4 texel = texture(uTexture, vUv);
  vec3 color = texel.rgb * vColor * uTint * uBrightness;

  outColor = vec4(color, texel.a);
}