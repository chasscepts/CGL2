import { Mat4 } from "../math/Mat4.js";

export class Transform {
  constructor() {
    this.children = [];
    this.isLocalDirty = true;
    this.isWorldDirty = true;
    this.localMatrix = Mat4.identity();
    this.parent = null;
    this.position = [0, 0, 0];
    this.rotation = [0, 0, 0];
    this.scale = [1, 1, 1];
    this.worldMatrix = Mat4.identity();
  }

  addChild = (childTransform) => {
    if (childTransform.parent) {
      childTransform.parent.removeChild(childTransform);
    }

    childTransform.parent = this;

    this.children.push(childTransform);
    childTransform.markWorldDirty();
  };

  getLocalMatrix = () => {
    if (!this.isLocalDirty) {
      return this.localMatrix;
    }

    const translation = Mat4.translation(
      this.position[0],
      this.position[1],
      this.position[2],
    );

    const rotationX = Mat4.rotationX(this.rotation[0]);
    const rotationY = Mat4.rotationY(this.rotation[1]);
    const rotationZ = Mat4.rotationZ(this.rotation[2]);

    const rotation = Mat4.multiply(
      rotationZ,
      Mat4.multiply(rotationY, rotationX),
    );

    const scale = Mat4.scale(
      this.scale[0],
      this.scale[1],
      this.scale[2],
    );

    this.localMatrix = Mat4.multiply(
      translation,
      Mat4.multiply(rotation, scale),
    );

    this.isLocalDirty = false;

    return this.localMatrix;
  };

  getModelMatrix = () => {
    return this.getWorldMatrix();
  };

  getWorldMatrix = () => {
    if (!this.isWorldDirty) {
      return this.worldMatrix;
    }

    const localMatrix = this.getLocalMatrix();

    if (!this.parent) {
      this.worldMatrix = localMatrix;
    } else {
      this.worldMatrix = Mat4.multiply(
        this.parent.getWorldMatrix(),
        localMatrix,
      );
    }

    this.isWorldDirty = false;

    return this.worldMatrix;
  };

  getWorldPosition = () => {
    const worldMatrix = this.getWorldMatrix();
  
    return [
      worldMatrix[12],
      worldMatrix[13],
      worldMatrix[14],
    ];
  };

  markLocalDirty = () => {
    this.isLocalDirty = true;
    this.markWorldDirty();
  };

  markWorldDirty = () => {
    this.isWorldDirty = true;

    this.children.forEach((child) => {
      child.markWorldDirty();
    });
  };

  removeChild = (childTransform) => {
    this.children = this.children.filter((child) => {
      return child !== childTransform;
    });

    if (childTransform.parent === this) {
      childTransform.parent = null;
      childTransform.markWorldDirty();
    }
  };

  rotate = (x, y, z) => {
    this.setRotation(
      this.rotation[0] + x,
      this.rotation[1] + y,
      this.rotation[2] + z,
    );
  };

  rotateX = (radians) => {
    this.rotate(radians, 0, 0);
  };

  rotateY = (radians) => {
    this.rotate(0, radians, 0);
  };

  rotateZ = (radians) => {
    this.rotate(0, 0, radians);
  };

  setPosition = (x, y, z) => {
    this.position = [x, y, z];
    this.markLocalDirty();
  };

  setPositionArray = (position) => {
    this.setPosition(
      position[0],
      position[1],
      position[2],
    );
  };

  setX = (x) => {
    this.setPosition(
      x,
      this.position[1],
      this.position[2],
    );
  };
  
  setY = (y) => {
    this.setPosition(
      this.position[0],
      y,
      this.position[2],
    );
  };
  
  setZ = (z) => {
    this.setPosition(
      this.position[0],
      this.position[1],
      z,
    );
  };

  setRotation = (x, y, z) => {
    this.rotation = [x, y, z];
    this.markLocalDirty();
  };

  setRotationArray = (rotation) => {
    this.setRotation(
      rotation[0],
      rotation[1],
      rotation[2],
    );
  };

  setScale = (x, y, z) => {
    this.scale = [x, y, z];
    this.markLocalDirty();
  };

  setScaleArray = (scale) => {
    this.setScale(
      scale[0],
      scale[1],
      scale[2],
    );
  };

  setUniformScale = (value) => {
    this.setScale(value, value, value);
  };

  translate = (x, y, z) => {
    this.setPosition(
      this.position[0] + x,
      this.position[1] + y,
      this.position[2] + z,
    );
  };
}