import { ColliderComponent } from "./ColliderComponent.js";
import { Component } from "../../core/Component.js";
import { Vec3 } from "../../math/Vec3.js";
import { MovingPlatformComponent } from "../behaviors/MovingPlatformComponent.js";
import { UpdatePhase } from "../../core/UpdatePhase.js";

/** @import { CollisionSystem } from "../../collision/CollisionSystem.js" */
/** @import { GameObject } from "../../core/GameObject.js" */
/** @import { Scene } from "../../scene/Scene.js" */

export class CharacterControllerComponent extends Component {
  /**
   * 
   * @param {Object} options 
   * @param {CollisionSystem} options.collisionSystem
   * @param {Scene} options.scene
   * @param {number} [options.maxIterations]
   * @param {number} [options.skinWidth]
   */
  constructor(options = {}) {
    super();

    if (!options.collisionSystem) {
      throw new Error("CharacterControllerComponent requires collisionSystem.");
    }

    if (!options.scene) {
      throw new Error("CharacterControllerComponent requires scene.");
    }

    this.collider = null;
    this.collisionSystem = options.collisionSystem;
    this.coyoteTime = options.coyoteTime ?? 0.12;
    this.coyoteTimer = 0;
    this.fallGravityMultiplier = options.fallGravityMultiplier ?? 1.8;
    this.gravity = options.gravity ?? -20;
    this.groundCollider = null;
    this.groundNormal = [0, 1, 0];
    this.groundSnapDistance = options.groundSnapDistance ?? 0.08;
    this.isGrounded = false;
    this.jumpBufferTime = options.jumpBufferTime ?? 0.12;
    this.jumpBufferTimer = 0;
    this.jumpCutMultiplier = options.jumpCutMultiplier ?? 0.45;
    this.jumpHeld = false;
    this.jumpRequested = false;
    this.jumpSpeed = options.jumpSpeed ?? 7;
    this.maxFallSpeed = options.maxFallSpeed ?? -30;
    this.maxIterations = options.maxIterations ?? 3;
    this.minGroundNormalY = options.minGroundNormalY ?? 0.65;
    this.moveInput = [0, 0, 0];
    this.previousGroundCollider = null;
    this.scene = options.scene;
    this.skinWidth = options.skinWidth ?? 0.001;
    this.speed = options.speed ?? 3;
    this.updatePhase = UpdatePhase.movement;
    this.verticalVelocity = 0;
  }

  applyGravity = (deltaTime) => {
    if (this.isGrounded && this.verticalVelocity < 0) {
      this.verticalVelocity = 0;
    }
  
    const gravityMultiplier = this.verticalVelocity < 0
      ? this.fallGravityMultiplier
      : 1;
  
    this.verticalVelocity += this.gravity * gravityMultiplier * deltaTime;
  
    if (this.verticalVelocity < this.maxFallSpeed) {
      this.verticalVelocity = this.maxFallSpeed;
    }
  };

  applyGroundMovement = () => {
    const groundDelta = this.getGroundDelta();
  
    if (Vec3.length(groundDelta) === 0) {
      return;
    }
  
    this.applyMovement(groundDelta);
  };

  applyMovement = (movement) => {
    const position = this.gameObject.transform.position;
  
    this.gameObject.transform.setPosition(
      position[0] + movement[0],
      position[1] + movement[1],
      position[2] + movement[2],
    );
  };

  calculateSlideMovement = (movement, contacts) => {
    let slideMovement = movement;
  
    contacts.forEach((entry) => {
      const normal = entry.contact.normal;
      const intoSurface = Vec3.dot(slideMovement, normal);
  
      if (intoSurface < 0) {
        slideMovement = Vec3.subtract(
          slideMovement,
          Vec3.scale(normal, intoSurface),
        );
      }
    });
  
    return slideMovement;
  };

  canJump = () => {
    return this.coyoteTimer > 0;
  };

  fixedUpdate = (fixedDeltaTime) => {
    this.updateGroundedState();
    this.applyGroundMovement();
    this.updateJumpTimers(fixedDeltaTime);
    this.tryConsumeJump();
    this.applyGravity(fixedDeltaTime);
  
    const horizontalMovement = Vec3.scale(
      this.moveInput,
      this.speed * fixedDeltaTime,
    );
  
    const verticalMovement = [
      0,
      this.verticalVelocity * fixedDeltaTime,
      0,
    ];
  
    const movement = Vec3.add(
      horizontalMovement,
      verticalMovement,
    );
  
    this.move(movement);
    this.updateGroundedState();
  
    if (this.isGrounded) {
      this.snapToGround();
    }
  };

  getDebugState = () => {
    return {
      coyoteTimer: this.coyoteTimer,
      grounded: this.isGrounded,
      groundObject: this.groundCollider?.gameObject?.name ?? null,
      jumpBufferTimer: this.jumpBufferTimer,
      verticalVelocity: this.verticalVelocity,
    };
  };

  getGroundDelta = () => {
    if (!this.isGrounded) {
      return [0, 0, 0];
    }
  
    if (!this.groundCollider) {
      return [0, 0, 0];
    }
  
    /** @type {MovingPlatformComponent} */
    const platform = this.groundCollider.gameObject.getComponent(MovingPlatformComponent);
  
    if (!platform) {
      return [0, 0, 0];
    }
  
    return platform.getDelta();
  };

  getSolidContacts = () => {
    const colliders = this.scene.getComponents(ColliderComponent);
  
    return this.collisionSystem.getContacts(
      this.collider,
      colliders,
    );
  };

  holdJump = () => {
    this.jumpHeld = true;
  };

  isTinyMovement = (movement) => {
    return Vec3.length(movement) < 0.00001;
  };

  logContacts = () => {
    const contacts = this.getSolidContacts();
    console.log("contacts", contacts.length);

    contacts.forEach((entry) => {
      console.log(entry.contact.normal);
    });

    console.log(this.getDebugState());
  };
  
  move = (movement) => {
    let remainingMovement = movement;
  
    for (let index = 0; index < this.maxIterations; index += 1) {
      if (this.isTinyMovement(remainingMovement)) {
        return;
      }
  
      this.applyMovement(remainingMovement);
  
      const contacts = this.getSolidContacts();
  
      if (contacts.length === 0) {
        return;
      }
  
      this.resolveContacts(contacts);
  
      remainingMovement = this.calculateSlideMovement(
        remainingMovement,
        contacts,
      );
    }
  };

  /**
   * @param {GameObject} gameObject
   */
  onAttach = (gameObject) => {
    this.gameObject = gameObject;
    this.collider = gameObject.getComponent(ColliderComponent);

    if (!this.collider) {
      throw new Error("CharacterControllerComponent requires a ColliderComponent.");
    }

    this.collider.movable = true;
    this.collider.isTrigger = false;
    this.collider.useGlobalResolution = false;
  };

  releaseJump = () => {
    this.jumpHeld = false;
  
    if (this.verticalVelocity <= 0) {
      return;
    }
  
    this.verticalVelocity *= this.jumpCutMultiplier;
  };

  requestJump = () => {
    this.jumpBufferTimer = this.jumpBufferTime;
    this.jumpRequested = true;
  };

  resolveContacts = (contacts) => {
    contacts.forEach((entry) => {
      const correction = Vec3.scale(
        entry.contact.normal,
        -entry.contact.penetration - this.skinWidth,
      );
  
      this.applyMovement(correction);
      this.updateVelocityFromContact(entry.contact);
    });
  };

  setMoveInput = (moveInput) => {
    this.moveInput = moveInput;
  };

  snapToGround = () => {
    if (!this.isGrounded) {
      return;
    }
  
    if (this.verticalVelocity > 0) {
      return;
    }
  
    this.applyMovement([0, -this.groundSnapDistance, 0]);
  
    const contacts = this.getSolidContacts();
  
    if (contacts.length === 0) {
      this.applyMovement([0, this.groundSnapDistance, 0]);
      this.isGrounded = false;
  
      return;
    }
  
    this.resolveContacts(contacts);
    this.verticalVelocity = 0;
  };

  tryConsumeJump = () => {
    if (this.jumpBufferTimer <= 0) {
      return;
    }
  
    if (!this.canJump()) {
      return;
    }
  
    this.verticalVelocity = this.jumpSpeed;
    this.isGrounded = false;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.jumpRequested = false;
    this.jumpHeld = true;
  };

  updateGroundedState = () => {
    this.groundCollider = null;
    this.groundNormal = [0, 1, 0];
    this.isGrounded = false;
  
    const originalPosition = [...this.gameObject.transform.position];
  
    this.applyMovement([
      0,
      -this.groundSnapDistance,
      0,
    ]);
  
    const contacts = this.getSolidContacts();

    this.gameObject.transform.setPosition(
      originalPosition[0],
      originalPosition[1],
      originalPosition[2],
    );
  
    contacts.forEach((entry) => {
      const normal = entry.contact.normal;
  
      if (normal[1] > -this.minGroundNormalY) {
        return;
      }
  
      this.groundCollider = entry.collider;
      this.isGrounded = true;
      this.groundNormal = [
        -normal[0],
        -normal[1],
        -normal[2],
      ];
    });
  };
  
  updateJumpTimers = (deltaTime) => {
    if (this.isGrounded) {
      this.coyoteTimer = this.coyoteTime;
    } else {
      this.coyoteTimer = Math.max(
        0,
        this.coyoteTimer - deltaTime,
      );
    }
  
    this.jumpBufferTimer = Math.max(
      0,
      this.jumpBufferTimer - deltaTime,
    );
  };

  updateVelocityFromContact = (contact) => {
    if (contact.normal[1] < -this.minGroundNormalY && this.verticalVelocity < 0) {
      this.verticalVelocity = 0;

      return;
    }
  
    if (contact.normal[1] > this.minGroundNormalY && this.verticalVelocity > 0) {
      this.verticalVelocity = 0;
    }
  };
}
