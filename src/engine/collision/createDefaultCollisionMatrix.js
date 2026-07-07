import { CollisionLayer } from "./CollisionLayer.js";
import { CollisionMatrix } from "./CollisionMatrix.js";

export const createDefaultCollisionMatrix = () => {
  const matrix = new CollisionMatrix();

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
