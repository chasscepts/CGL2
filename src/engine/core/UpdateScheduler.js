import { UpdatePhase } from "./UpdatePhase.js";

/** @import { Component } from "./Component.js" */
/** @import { Scene } from "../scene/Scene.js" */

export class UpdateScheduler {
  constructor() {
    this.phases = [
      UpdatePhase.early,
      UpdatePhase.input,
      UpdatePhase.movement,
      UpdatePhase.normal,
      UpdatePhase.late,
    ];
    this.defaultPhaseIndex = this.phases.indexOf(UpdatePhase.normal);
  }

  /**
   * @param {Component} component 
   * @returns {boolean}
   */
  canUpdate = (component) => {
    if (!component.enabled) {
      return false;
    }

    if (!component.gameObject) {
      return false;
    }

    if (!component.gameObject.isActiveInHierarchy()) {
      return false;
    }

    if (component.gameObject.pendingDestroy) {
      return false;
    }

    if (component.gameObject.destroyed) {
      return false;
    }

    return true;
  };

  /**
   * @param {Scene} scene 
   * @returns {Component[]}
   */
  collectComponents = (scene) => {
    const components = [];

    scene.traverse((gameObject) => {
      if (!gameObject.isActiveInHierarchy() || gameObject.pendingDestroy) {
        return;
      }

      gameObject.components.forEach((component) => {
        if (!component.enabled) {
          return;
        }

        components.push(component);
      });
    });

    return components;
  };

  fixedUpdate = (scene, fixedDeltaTime) => {
    this.run(scene, fixedDeltaTime, "fixedUpdate");
  };

  getDebugOrder = (scene) => {
    const components = this.sortComponents(
      this.collectComponents(scene),
    );
  
    return components.map((component) => {
      return {
        component: component.constructor.name,
        object: component.gameObject?.name ?? "Unknown",
        phase: component.updatePhase,
        priority: component.updatePriority,
      };
    });
  };

  getPhaseIndex = (phase) => {
    const index = this.phases.indexOf(phase);

    if (index === -1) {
      return this.defaultPhaseIndex;
    }

    return index;
  };

  run = (scene, deltaTime, methodName) => {
    const components = this.collectComponents(scene);
    const sortedComponents = this.sortComponents(components);
  
    sortedComponents.forEach((component) => {
      if (!this.canUpdate(component)) {
        return;
      }
  
      component[methodName](deltaTime);
    });
  };

  runPhase = (scene, deltaTime, methodName, phase) => {
    const components = this.collectComponents(scene);
    const sortedComponents = this.sortComponents(components);
  
    sortedComponents.forEach((component) => {
      if (component.updatePhase !== phase) {
        return;
      }
  
      if (!this.canUpdate(component)) {
        return;
      }
  
      component[methodName](deltaTime);
    });
  };

  runPhases = (scene, deltaTime, methodName, phases) => {
    phases.forEach((phase) => {
      this.runPhase(
        scene,
        deltaTime,
        methodName,
        phase,
      );
    });
  };

  /**
   * @param {Component[]} components 
   * @returns {Component[]}
   */
  sortComponents = (components) => {
    return components.sort((a, b) => {
      const phaseA = this.getPhaseIndex(a.updatePhase);
      const phaseB = this.getPhaseIndex(b.updatePhase);

      if (phaseA !== phaseB) {
        return phaseA - phaseB;
      }

      if (a.updatePriority !== b.updatePriority) {
        return a.updatePriority - b.updatePriority;
      }
  
      return a.runtimeId - b.runtimeId;
    });
  };

  /**
   * @param {Scene} scene 
   * @param {number} deltaTime
   */
  update = (scene, deltaTime) => {
    this.run(scene, deltaTime, "update");
  };
}
