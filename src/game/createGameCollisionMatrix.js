import { CollisionLayer } from "../engine/collision/CollisionLayer.js";
import { CollisionMatrix } from "../engine/collision/CollisionMatrix.js";

export const createGameCollisionMatrix = () => {
  const matrix = new CollisionMatrix({ defaultValue: false });

  matrix.disable(CollisionLayer.default, CollisionLayer.pickup);
  matrix.disable(CollisionLayer.pickup, CollisionLayer.pickup);
  matrix.disable(CollisionLayer.enemy, CollisionLayer.pickup);
  matrix.disable(CollisionLayer.projectile, CollisionLayer.pickup);
  matrix.disable(CollisionLayer.sensor, CollisionLayer.sensor);

  matrix.enable(CollisionLayer.player, CollisionLayer.pickup);
  matrix.enable(CollisionLayer.player, CollisionLayer.enemy);
  matrix.enable(CollisionLayer.player, CollisionLayer.environment);
  matrix.enable(CollisionLayer.enemy, CollisionLayer.environment);
  matrix.enable(CollisionLayer.projectile, CollisionLayer.enemy);
  matrix.enable(CollisionLayer.projectile, CollisionLayer.environment);

  return matrix;
};
