#version 300 es

precision highp float;

#define MAX_POINT_LIGHTS 4

in vec3 vColor;
in vec3 vNormal;
in vec3 vWorldPosition;
in vec2 vUv;

uniform int uPointLightCount;

uniform float uAlpha;
uniform float uAmbientStrength;
uniform float uBrightness;
uniform float uLightIntensity;
uniform float uPointLightConstants[MAX_POINT_LIGHTS];
uniform float uPointLightIntensities[MAX_POINT_LIGHTS];
uniform float uPointLightLinears[MAX_POINT_LIGHTS];
uniform float uPointLightQuadratics[MAX_POINT_LIGHTS];
uniform float uShininess;
uniform float uSpecularStrength;

uniform sampler2D uTexture;

uniform vec3 uLightColor;
uniform vec3 uLightDirection;
uniform vec3 uPointLightColors[MAX_POINT_LIGHTS];
uniform vec3 uPointLightPositions[MAX_POINT_LIGHTS];
uniform vec3 uSpecularColor;
uniform vec3 uTint;
uniform vec3 uViewPosition;

uniform bool uFogEnabled;
uniform float uFogFar;
uniform float uFogNear;
uniform vec3 uFogColor;

out vec4 outColor;

float calculateFogFactor(float distanceFromCamera) {
  float fogRange = max(uFogFar - uFogNear, 0.0001);
  float fogFactor = (uFogFar - distanceFromCamera) / fogRange;

  return clamp(fogFactor, 0.0, 1.0);
}

vec3 calculatePointLight(
  int index,
  vec3 normal,
  vec3 viewDirection,
  vec3 baseColor
) {
  vec3 pointLightOffset = uPointLightPositions[index] - vWorldPosition;
  float pointLightDistance = length(pointLightOffset);
  vec3 pointLightDirection = normalize(pointLightOffset);

  float attenuation = 1.0 / (
    uPointLightConstants[index] +
    uPointLightLinears[index] * pointLightDistance +
    uPointLightQuadratics[index] * pointLightDistance * pointLightDistance
  );

  float pointDiffuseStrength = max(dot(normal, pointLightDirection), 0.0);

  vec3 pointHalfwayDirection = normalize(
    pointLightDirection + viewDirection
  );

  float pointSpecularAmount = pow(
    max(dot(normal, pointHalfwayDirection), 0.0),
    uShininess
  );

  vec3 pointDiffuse =
    baseColor *
    pointDiffuseStrength *
    uPointLightColors[index] *
    uPointLightIntensities[index] *
    attenuation;

  vec3 pointSpecular = vec3(0.0);

  if (pointDiffuseStrength > 0.0) {
    pointSpecular =
      pointSpecularAmount *
      uSpecularStrength *
      uSpecularColor *
      uPointLightIntensities[index] *
      attenuation;
  }

  return pointDiffuse + pointSpecular;
}

void main() {
  vec3 normal = normalize(vNormal);
  vec3 directionalLightDirection = normalize(-uLightDirection);
  vec3 viewDirection = normalize(uViewPosition - vWorldPosition);

  float directionalDiffuseStrength = max(
    dot(normal, directionalLightDirection),
    0.0
  );

  vec3 directionalHalfwayDirection = normalize(
    directionalLightDirection + viewDirection
  );

  float directionalSpecularAmount = pow(
    max(dot(normal, directionalHalfwayDirection), 0.0),
    uShininess
  );

  vec3 ambient = uAmbientStrength * uLightColor;

  vec3 directionalDiffuse =
    directionalDiffuseStrength * uLightColor * uLightIntensity;

  vec3 directionalSpecular = vec3(0.0);

  if (directionalDiffuseStrength > 0.0) {
    directionalSpecular =
      directionalSpecularAmount *
      uSpecularStrength *
      uSpecularColor *
      uLightIntensity;
  }

  vec4 texel = texture(uTexture, vUv);
  vec3 baseColor = texel.rgb * vColor * uTint * uBrightness;

  vec3 litColor = baseColor * (ambient + directionalDiffuse) +
    directionalSpecular;

  for (int i = 0; i < MAX_POINT_LIGHTS; i += 1) {
    if (i >= uPointLightCount) {
      break;
    }

    litColor += calculatePointLight(
      i,
      normal,
      viewDirection,
      baseColor
    );
  }

  vec3 color = litColor;

  if (uFogEnabled) {
    float distanceFromCamera = distance(uViewPosition, vWorldPosition);
    float fogFactor = calculateFogFactor(distanceFromCamera);

    color = mix(uFogColor, color, fogFactor);
  }

  outColor = vec4(color, uAlpha);
}