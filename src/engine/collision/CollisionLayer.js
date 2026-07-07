export const CollisionLayer = {
  default: "default",
  enemy: "enemy",
  environment: "environment",
  pickup: "pickup",
  player: "player",
  projectile: "projectile",
  sensor: "sensor",
};

const layers = Object.values(CollisionLayer);

export const isCollisionLayer = (layer) => {
  return layers.includes(layer);
};
