import { Component } from "../core/Component.js";
import { RenderCommand } from "../graphics/RenderCommand.js";
import { Vec3 } from "../math/Vec3.js";
import { BoundingSphere } from "../math/BoundingSphere.js";

/** @import { Mesh } from '../graphics/Mesh.js' */
/** @import { Material } from '../graphics/Material.js' */

export class MeshRenderer extends Component {
  /**
   * @param {Object} options
   * @param {Mesh} options.mesh
   * @param {Material} options.material
   * @param {boolean} [options.frustumCulling=true]
   */
  constructor(options) {
    super();

    if (!options.material) {
      throw new Error("MeshRenderer requires a material.");
    }

    if (!options.mesh) {
      throw new Error("MeshRenderer requires a mesh.");
    }

    this.frustumCulling = options.frustumCulling ?? true;
    this.debugBounds = options.debugBounds ?? false;
    this.material = options.material;
    this.mesh = options.mesh;
  }

  addDirectionalLightUniforms = (uniforms, light, environment) => {
    const ambientColor = environment?.ambientColor ?? [1, 1, 1];
    const ambientStrength = environment?.ambientStrength ?? 0.15;
  
    if (!light) {
      uniforms.set("uAmbientStrength", {
        type: "float",
        value: ambientStrength,
      });
  
      uniforms.set("uLightColor", {
        type: "vec3",
        value: ambientColor,
      });
  
      uniforms.set("uLightDirection", {
        type: "vec3",
        value: [0, -1, 0],
      });
  
      uniforms.set("uLightIntensity", {
        type: "float",
        value: 0,
      });
  
      return;
    }
  
    const lightData = light.getLightData();
  
    uniforms.set("uAmbientStrength", {
      type: "float",
      value: lightData.ambientStrength ?? ambientStrength,
    });
  
    uniforms.set("uLightColor", {
      type: "vec3",
      value: lightData.color ?? ambientColor,
    });
  
    uniforms.set("uLightDirection", {
      type: "vec3",
      value: lightData.direction,
    });
  
    uniforms.set("uLightIntensity", {
      type: "float",
      value: lightData.intensity,
    });
  };

  addEnvironmentUniforms = (uniforms, environment) => {
    const fog = environment?.fog ?? {};
    const fogColor = fog.color ?? environment?.skyColor ?? [0.08, 0.09, 0.12];
    const fogEnabled = fog.enabled ?? false;
    const fogFar = fog.far ?? 50.0;
    const fogNear = fog.near ?? 10.0;
  
    uniforms.set("uFogEnabled", {
      type: "bool",
      value: fogEnabled,
    });
  
    uniforms.set("uFogFar", {
      type: "float",
      value: fogFar,
    });
  
    uniforms.set("uFogNear", {
      type: "float",
      value: fogNear,
    });
  
    uniforms.set("uFogColor", {
      type: "vec3",
      value: fogColor,
    });
  };

  addLightingUniforms = (uniforms, context) => {
    if (this.material.lighting !== "lit") {
      return;
    }
  
    const camera = context.camera;
    const directionalLight = context.directionalLights[0] ?? null;
    const environment = context.environment;
    const pointLights = context.pointLights ?? [];
  
    uniforms.set("uViewPosition", {
      type: "vec3",
      value: camera.getPosition(),
    });
  
    this.addDirectionalLightUniforms(uniforms, directionalLight, environment);
    this.addEnvironmentUniforms(uniforms, environment);
    this.addPointLightUniforms(uniforms, pointLights);
  };

  addPointLightUniforms = (uniforms, lights) => {
    const maxPointLights = 4;
    const count = Math.min(lights.length, maxPointLights);
  
    uniforms.set("uPointLightCount", {
      type: "int",
      value: count,
    });
  
    for (let index = 0; index < maxPointLights; index += 1) {
      const light = lights[index];
  
      if (!light || index >= count) {
        uniforms.set(`uPointLightColors[${index}]`, {
          type: "vec3",
          value: [0, 0, 0],
        });
  
        uniforms.set(`uPointLightPositions[${index}]`, {
          type: "vec3",
          value: [0, 0, 0],
        });
  
        uniforms.set(`uPointLightIntensities[${index}]`, {
          type: "float",
          value: 0,
        });
  
        uniforms.set(`uPointLightConstants[${index}]`, {
          type: "float",
          value: 1,
        });
  
        uniforms.set(`uPointLightLinears[${index}]`, {
          type: "float",
          value: 0,
        });
  
        uniforms.set(`uPointLightQuadratics[${index}]`, {
          type: "float",
          value: 0,
        });
  
        continue;
      }
  
      const lightData = light.getLightData();
  
      uniforms.set(`uPointLightColors[${index}]`, {
        type: "vec3",
        value: lightData.color,
      });
  
      uniforms.set(`uPointLightPositions[${index}]`, {
        type: "vec3",
        value: lightData.position,
      });
  
      uniforms.set(`uPointLightIntensities[${index}]`, {
        type: "float",
        value: lightData.intensity,
      });
  
      uniforms.set(`uPointLightConstants[${index}]`, {
        type: "float",
        value: lightData.constant,
      });
  
      uniforms.set(`uPointLightLinears[${index}]`, {
        type: "float",
        value: lightData.linear,
      });
  
      uniforms.set(`uPointLightQuadratics[${index}]`, {
        type: "float",
        value: lightData.quadratic,
      });
    }
  };

  applyDirectionalLight = (light, environment) => {
    const ambientColor = environment?.ambientColor ?? [1, 1, 1];
    const ambientStrength = environment?.ambientStrength ?? 0.15;

    if (!light) {
      this.material.setFloat("uAmbientStrength", ambientStrength);
      this.material.setVec3("uLightColor", ambientColor);
      this.material.setVec3("uLightDirection", [0, -1, 0]);
      this.material.setFloat("uLightIntensity", 0);

      return;
    }

    const lightData = light.getLightData();

    this.material.setFloat(
      "uAmbientStrength",
      lightData.ambientStrength ?? ambientStrength,
    );

    this.material.setVec3(
      "uLightColor",
      lightData.color ?? ambientColor,
    );

    this.material.setVec3(
      "uLightDirection",
      lightData.direction,
    );

    this.material.setFloat(
      "uLightIntensity",
      lightData.intensity,
    );
  };

  applyEnvironment = (environment) => {
    const fog = environment?.fog ?? {};
    const fogColor = fog.color ?? environment?.skyColor ?? [0.08, 0.09, 0.12];
    const fogEnabled = fog.enabled ?? false;
    const fogFar = fog.far ?? 50.0;
    const fogNear = fog.near ?? 10.0;
  
    this.material.setBool("uFogEnabled", fogEnabled);
    this.material.setFloat("uFogFar", fogFar);
    this.material.setFloat("uFogNear", fogNear);
    this.material.setVec3("uFogColor", fogColor);
  };

  applyPointLight = (light) => {
    if (!light) {
      this.material.setVec3("uPointLightColor", [1, 1, 1]);
      this.material.setVec3("uPointLightPosition", [0, 0, 0]);
      this.material.setFloat("uPointLightConstant", 1.0);
      this.material.setFloat("uPointLightIntensity", 0.0);
      this.material.setFloat("uPointLightLinear", 0.09);
      this.material.setFloat("uPointLightQuadratic", 0.032);
  
      return;
    }
  
    const lightData = light.getLightData();
  
    this.material.setVec3(
      "uPointLightColor",
      lightData.color,
    );
  
    this.material.setVec3(
      "uPointLightPosition",
      lightData.position,
    );
  
    this.material.setFloat(
      "uPointLightConstant",
      lightData.constant,
    );
  
    this.material.setFloat(
      "uPointLightIntensity",
      lightData.intensity,
    );
  
    this.material.setFloat(
      "uPointLightLinear",
      lightData.linear,
    );
  
    this.material.setFloat(
      "uPointLightQuadratic",
      lightData.quadratic,
    );
  };

  applyPointLights = (lights) => {
    const maxPointLights = 4;
    const pointLights = lights.slice(0, maxPointLights);
  
    this.material.setInt("uPointLightCount", pointLights.length);
  
    pointLights.forEach((light, index) => {
      const lightData = light.getLightData();
  
      this.material.setVec3(
        `uPointLightColors[${index}]`,
        lightData.color,
      );
  
      this.material.setVec3(
        `uPointLightPositions[${index}]`,
        lightData.position,
      );
  
      this.material.setFloat(
        `uPointLightConstants[${index}]`,
        lightData.constant,
      );
  
      this.material.setFloat(
        `uPointLightIntensities[${index}]`,
        lightData.intensity,
      );
  
      this.material.setFloat(
        `uPointLightLinears[${index}]`,
        lightData.linear,
      );
  
      this.material.setFloat(
        `uPointLightQuadratics[${index}]`,
        lightData.quadratic,
      );
    });
  };

  createBaseUniforms = (context) => {
    const camera = context.camera;
    const uniforms = new Map();
  
    uniforms.set("uModel", {
      type: "mat4",
      value: this.gameObject.transform.getModelMatrix(),
    });
  
    uniforms.set("uView", {
      type: "mat4",
      value: camera.getViewMatrix(),
    });
  
    uniforms.set("uProjection", {
      type: "mat4",
      value: camera.getProjectionMatrix(),
    });
  
    return uniforms;
  };

  getDistanceToCamera = (camera) => {
    const cameraPosition = camera.getPosition();
    const objectPosition = this.gameObject.transform.getWorldPosition();
  
    return Vec3.length(
      Vec3.subtract(objectPosition, cameraPosition),
    );
  };

  getWorldBoundingBox = () => {
    return this.mesh.boundingBox.transform(
      this.gameObject.transform.getWorldMatrix(),
    );
  };

  getWorldBounds = () => {
    const localBounds = this.mesh.boundingSphere;
    const worldMatrix = this.gameObject.transform.getWorldMatrix();
    const worldCenter = [
      worldMatrix[0] * localBounds.center[0] +
        worldMatrix[4] * localBounds.center[1] +
        worldMatrix[8] * localBounds.center[2] +
        worldMatrix[12],
      worldMatrix[1] * localBounds.center[0] +
        worldMatrix[5] * localBounds.center[1] +
        worldMatrix[9] * localBounds.center[2] +
        worldMatrix[13],
      worldMatrix[2] * localBounds.center[0] +
        worldMatrix[6] * localBounds.center[1] +
        worldMatrix[10] * localBounds.center[2] +
        worldMatrix[14],
    ];
  
    return new BoundingSphere(
      worldCenter,
      localBounds.radius * this.getMaxWorldScale(worldMatrix),
    );
  };

  getMaxWorldScale = (worldMatrix) => {
    const scaleX = Math.hypot(
      worldMatrix[0],
      worldMatrix[1],
      worldMatrix[2],
    );
  
    const scaleY = Math.hypot(
      worldMatrix[4],
      worldMatrix[5],
      worldMatrix[6],
    );
  
    const scaleZ = Math.hypot(
      worldMatrix[8],
      worldMatrix[9],
      worldMatrix[10],
    );
  
    return Math.max(scaleX, scaleY, scaleZ);
  };

  isVisible = (context) => {
    if (!this.frustumCulling) {
      return true;
    }
  
    if (!context.frustum) {
      return true;
    }
  
    const bounds = this.getWorldBounds();
  
    return context.frustum.intersectsSphere(bounds);
  };

  render = (context) => {
    if (!this.mesh || !this.material) {
      return;
    }

    const visible = this.isVisible(context);

    if (context.debugLines) {
      if (context.debugOptions?.drawBoundingBoxes || this.debugBounds) {
        context.debugLines.addBoundingBox(
          this.getWorldBoundingBox(),
          visible ? [0, 1, 0] : [1, 0, 0],
        );
      }
      
      if (context.debugOptions?.drawBoundingSpheres || this.debugBounds) {
        context.debugLines.addBoundingSphere(
          this.getWorldBounds(),
          [1, 1, 0],
        );
      }
    }

    if (!visible) {
      if (context.renderStats) {
        context.renderStats.culled += 1;
      }

      return;
    }

    if (context.renderStats) {
      context.renderStats.visible += 1;
    }
  
    const uniforms = this.createBaseUniforms(context);
  
    this.addLightingUniforms(uniforms, context);
  
    context.renderQueues.submit(new RenderCommand({
      distanceToCamera: this.getDistanceToCamera(context.camera),
      gameObject: this.gameObject,
      material: this.material,
      mesh: this.mesh,
      uniforms,
    }));
  };

  onDestroy = () => {
    this.material = null;
    this.mesh = null;
  };
}
