import { DestroyAfterTimeComponent } from "./components/behaviors/DestroyAfterTimeComponent.js";
import { HealthComponent } from "./components/HealthComponent.js";
import { LogOnDestroyComponent } from "./components/behaviors/LogOnDestroyComponent.js";
import { PlayerController } from "./components/PlayerController.js";
import { PickupComponent } from "./components/PickupComponent.js";
import { PickupTrigger } from "./components/PickupTrigger.js";
import { validateColliderCommon } from "../engine/scene/registerEngineComponents.js";

export const registerGameComponents = (registry) => {
  registry.registerMany({
    DestroyAfterTimeComponent: (context, definition) => {
      return new DestroyAfterTimeComponent({
        duration: definition.duration,
        onDestroyed: definition.onDestroyed,
      });
    },
    HealthComponent: (context, definition) => {
      return new HealthComponent({
        current: definition.current,
        max: definition.max,
      });
    },
    LogOnDestroyComponent: (context, definition) => {
      return new LogOnDestroyComponent({
        message: definition.message,
      });
    },
    PickupComponent: (context, definition) => {
      return new PickupComponent({
        kind: definition.kind,
        value: definition.value,
      });
    },
    PickupTrigger: (context, definition) => {
      validateColliderCommon(definition);

      return new PickupTrigger({
        bodyType: definition.bodyType ?? "static",
        center: definition.center,
        kind: definition.kind,
        layer: definition.layer,
        movable: definition.movable,
        radius: definition.radius,
        value: definition.value,
      });
    },
    PlayerController: (context, definition) => {
      return new PlayerController({
        input: context.input,
        speed: definition.speed,
      });
    },
  });
};
