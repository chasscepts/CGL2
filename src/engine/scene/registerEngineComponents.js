import { CameraComponent } from "../components/CameraComponent.js";
import { CameraLookAtTargetComponent } from "../components/behaviors/CameraLookAtTargetComponent.js";
import { DirectionalLight } from "../components/DirectionalLight.js";
import { FollowTargetComponent } from "../components/behaviors/FollowTargetComponent.js";
import { FreeCameraControllerComponent } from "../components/FreeCameraControllerComponent.js";
import { LightFlickerComponent } from "../components/behaviors/LightFlickerComponent.js";
import { MeshRenderer } from "../components/MeshRenderer.js";
import { OrbitCameraControllerComponent } from "../components/OrbitCameraControllerComponent.js";
import { OrbitComponent } from "../components/behaviors/OrbitComponent.js";
import { OscillateComponent } from "../components/behaviors/OscillateComponent.js";
import { PointLight } from "../components/PointLight.js";
import { RotateComponent } from "../components/behaviors/RotateComponent.js";
import { BoxCollider } from "../components/collision/BoxCollider.js";
import { SphereCollider } from "../components/collision/SphereCollider.js";
import { isCollisionLayer } from "../collision/CollisionLayer.js";
import { CharacterControllerComponent } from "../components/collision/CharacterControllerComponent.js";
import { MovingPlatformComponent } from "../components/behaviors/MovingPlatformComponent.js";

const validateColliderBodyType = (definition) => {
  if (definition.bodyType === undefined) {
    return;
  }

  if (
    definition.bodyType !== "static" &&
    definition.bodyType !== "dynamic"
  ) {
    throw new Error("Collider bodyType must be static or dynamic.");
  }
};

const validateColliderLayer = (definition) => {
  if (
    definition.layer !== undefined &&
    !isCollisionLayer(definition.layer)
  ) {
    throw new Error(`Unknown collision layer: ${definition.layer}`);
  }
};

export const validateColliderCommon = (definition) => {
  validateColliderBodyType(definition);
  validateColliderLayer(definition);

  if (
    definition.isTrigger !== undefined &&
    typeof definition.isTrigger !== "boolean"
  ) {
    throw new Error("Collider isTrigger must be a boolean.");
  }

  if (
    definition.movable !== undefined &&
    typeof definition.movable !== "boolean"
  ) {
    throw new Error("Collider movable must be a boolean.");
  }

  if (
    definition.useGlobalResolution !== undefined &&
    typeof definition.useGlobalResolution !== "boolean"
  ) {
    throw new Error("Collider useGlobalResolution must be a boolean.");
  }
};

export const registerEngineComponents = (registry) => {
  registry.register("BoxCollider", (context, definition) => {
    validateColliderCommon(definition);

    return new BoxCollider({
      bodyType: definition.bodyType,
      isTrigger: definition.isTrigger,
      layer: definition.layer,
      max: definition.max,
      min: definition.min,
      movable: definition.movable,
      useGlobalResolution: definition.useGlobalResolution,
    });
  });

  registry.register("CameraLookAtTargetComponent", (context, definition) => {
    if (!definition.target) {
      throw new Error("CameraLookAtTargetComponent definition requires target.");
    }
  
    return new CameraLookAtTargetComponent({
      target: context.resolver.getObject(definition.target),
    });
  });

  registry.register("CameraComponent", (context, definition) => {
    return new CameraComponent({
      aspect: definition.aspect ?? 1,
      far: definition.far,
      fov: definition.fov,
      near: definition.near,
      target: definition.target,
      up: definition.up,
    });
  });

  registry.register("CharacterControllerComponent", (context, definition) => {
    return new CharacterControllerComponent({
      collisionSystem: context.collisionSystem,
      coyoteTime: definition.coyoteTime,
      fallGravityMultiplier: definition.fallGravityMultiplier,
      gravity: definition.gravity,
      groundSnapDistance: definition.groundSnapDistance,
      jumpBufferTime: definition.jumpBufferTime,
      jumpCutMultiplier: definition.jumpCutMultiplier,
      jumpSpeed: definition.jumpSpeed,
      maxFallSpeed: definition.maxFallSpeed,
      maxIterations: definition.maxIterations,
      minGroundNormalY: definition.minGroundNormalY,
      scene: context.scene,
      skinWidth: definition.skinWidth,
      speed: definition.speed,
    });
  });

  registry.register("DirectionalLight", (context, definition) => {
    return new DirectionalLight({
      ambientStrength: definition.ambientStrength,
      color: definition.color,
      direction: definition.direction,
      intensity: definition.intensity,
    });
  });

  registry.register("FollowTargetComponent", (context, definition) => {
    if (!definition.target) {
      throw new Error("FollowTargetComponent definition requires target.");
    }
  
    return new FollowTargetComponent({
      offset: definition.offset,
      target: context.resolver.getObject(definition.target),
    });
  });

  registry.register("FreeCameraControllerComponent", (context, definition) => {
    return new FreeCameraControllerComponent({
      input: context.input,
      lookSensitivity: definition.lookSensitivity,
      moveSpeed: definition.moveSpeed,
      pitch: definition.pitch,
      sprintMultiplier: definition.sprintMultiplier,
      yaw: definition.yaw,
    });
  });

  registry.register("LightFlickerComponent", (context, definition) => {
    return new LightFlickerComponent({
      baseIntensity: definition.baseIntensity,
      flickerAmount: definition.flickerAmount,
      frequency: definition.frequency,
    });
  });

  registry.register("MeshRenderer", (context, definition) => {
    if (!definition.material) {
      throw new Error("MeshRenderer definition requires material.");
    }

    if (!definition.mesh) {
      throw new Error("MeshRenderer definition requires mesh.");
    }

    if (
      definition.debugBounds !== undefined &&
      typeof definition.debugBounds !== "boolean"
    ) {
      throw new Error("MeshRenderer debugBounds must be a boolean.");
    }

    if (
      definition.frustumCulling !== undefined &&
      typeof definition.frustumCulling !== "boolean"
    ) {
      throw new Error("MeshRenderer frustumCulling must be a boolean.");
    }

    return new MeshRenderer({
      debugBounds: definition.debugBounds,
      frustumCulling: definition.frustumCulling,
      material: context.resources.getMaterial(definition.material),
      mesh: context.resources.getMesh(definition.mesh),
    });
  });

  registry.register("MovingPlatformComponent", (context, definition) => {
    return new MovingPlatformComponent({
      axis: definition.axis,
      distance: definition.distance,
      speed: definition.speed,
    });
  });

  registry.register("OrbitCameraControllerComponent", (context, definition) => {
    return new OrbitCameraControllerComponent({
      input: context.input,
      maxRadius: definition.maxRadius,
      minRadius: definition.minRadius,
      pitch: definition.pitch,
      radius: definition.radius,
      target: definition.target,
      yaw: definition.yaw,
    });
  });

  registry.register("OrbitComponent", (context, definition) => {
    return new OrbitComponent({
      center: definition.center,
      height: definition.height,
      radius: definition.radius,
      speed: definition.speed,
    });
  });

  registry.register("OscillateComponent", (context, definition) => {
    return new OscillateComponent({
      amplitude: definition.amplitude,
      basePosition: definition.basePosition,
      frequency: definition.frequency,
    });
  });

  registry.register("PointLight", (context, definition) => {
    return new PointLight({
      color: definition.color,
      constant: definition.constant,
      intensity: definition.intensity,
      linear: definition.linear,
      quadratic: definition.quadratic,
    });
  });

  registry.register("RotateComponent", (context, definition) => {
    return new RotateComponent({
      speed: definition.speed,
    });
  });

  registry.register("SphereCollider", (context, definition) => {
    if (
      definition.radius !== undefined &&
      typeof definition.radius !== "number"
    ) {
      throw new Error("SphereCollider radius must be a number.");
    }
    validateColliderCommon(definition);

    return new SphereCollider({
      bodyType: definition.bodyType,
      center: definition.center,
      isTrigger: definition.isTrigger,
      layer: definition.layer,
      movable: definition.movable,
      radius: definition.radius,
      useGlobalResolution: definition.useGlobalResolution,
    });
  });
};
