import { Renderer } from "../graphics/Renderer.js";
import { Shader } from "../graphics/Shader.js";
import { Time } from "./Time.js";
import { Input } from "../input/Input.js";
import { GameObject } from "./GameObject.js";
import { MeshRenderer } from "../components/MeshRenderer.js";
import { Scene } from "../scene/Scene.js";
import { Texture2D } from "../graphics/Texture2D.js";
import { DirectionalLight } from "../components/DirectionalLight.js";
import { PointLight } from "../components/PointLight.js";
import { AssetLoader } from "../assets/AssetLoader.js";
import { MaterialFactory, MaterialPresets } from "../graphics/MaterialFactory.js";
import { PrimitiveFactory } from "../graphics/PrimitiveFactory.js";
import { CameraComponent } from "../components/CameraComponent.js";
import { FreeCameraControllerComponent } from "../components/FreeCameraControllerComponent.js";
import { OrbitCameraControllerComponent } from "../components/OrbitCameraControllerComponent.js";
import { RotateComponent } from "../components/behaviors/RotateComponent.js";
import { OscillateComponent } from "../components/behaviors/OscillateComponent.js";
import { OrbitComponent } from "../components/behaviors/OrbitComponent.js";
import { LightFlickerComponent } from "../components/behaviors/LightFlickerComponent.js";
import { ResourceManager } from "../assets/ResourceManager.js";
import { SceneBuilder } from "../scene/SceneBuilder.js";
import { SceneResourceLoader } from "../scene/SceneResourceLoader.js";
import { ComponentRegistry } from "../scene/ComponentRegistry.js";
import { registerEngineComponents } from "../scene/registerEngineComponents.js";
import { registerGameComponents } from "../../game/registerGameComponents.js";
import { RenderQueueManager } from "../graphics/RenderQueueManager.js";
import { DebugLineRenderer } from "../debug/DebugLineRenderer.js";
import { CollisionSystem } from "../collision/CollisionSystem.js";
import { ColliderComponent } from "../components/collision/ColliderComponent.js";
import { createGameCollisionMatrix } from "../../game/createGameCollisionMatrix.js";
import { UpdatePhase } from "./UpdatePhase.js";

export class Application {
  constructor(options) {
    this.assets = {
      images: {},
      shaders: {},
    };
    this.canvas = options.canvas;
    this.collisionSystem = new CollisionSystem({
      broadPhase: "spatialHash",
      cellSize: 4,
      matrix: createGameCollisionMatrix(),
    });
    this.componentRegistry = new ComponentRegistry();
    this.cubes = [];
    this.currentSceneResources = null;
    this.currentSceneUrl = null;
    this.debugLines = null;
    this.debugOptions = {
      drawBoundingBoxes: false,
      drawBoundingSpheres: false,
      drawColliders: false,
    };
    this.fixedAccumulator = 0;
    this.fixedDeltaTime = 1 / 60;
    this.frameStats = {
      fixedSteps: 0,
    };
    this.input = new Input({
      keyboardTarget: window,
      mouseTarget: this.canvas,
    });
    this.interpolationAlpha = 0;
    this.isLampRotationPaused = false;
    this.isRotationPaused = false;
    this.isSwitchingScene = false;
    this.maxFrameDeltaTime = 1 / 15;
    this.maxFixedStepsPerFrame = 5;
    this.renderer = new Renderer(this.canvas);
    this.renderQueues = new RenderQueueManager();
    this.resources = new ResourceManager();
    this.running = false;
    this.scene = new Scene();
    this.sceneBuildContext = null;
    this.sceneBuilder = null;
    this.sceneResourceLoader = null;
    this.time = new Time();

    registerEngineComponents(this.componentRegistry);
    registerGameComponents(this.componentRegistry);
  }
  
  addCube = (material, name, position, index) => {
    const cube = new GameObject(name);

    cube.transform.setPosition(...position);

    cube.addComponent(new MeshRenderer({
      mesh: this.resources.getMesh("cube"),
      material: material,
    }));

    cube.addComponent(new RotateComponent({
      speed: [
        0.5 + index * 0.2,
        0.8 + index * 0.3,
        0,
      ],
    }));

    this.cubes.push(cube);

    this.scene.add(cube);
  };

  clearSceneObjects = () => {
    const keepHierarchies = this.scene.gameObjects.filter((gameObject) => (
      gameObject.persistent && !gameObject.parent
    ));
  
    this.scene.clear({
      keepHierarchies,
    });

    this.scene.setActiveCamera(this.mainCamera, "mainCamera");
    this.mainCameraController.enabled = true;
    this.orbitCameraController.enabled = false;
  };

  createCubes = () => {
    const materials = [
      this.resources.getMaterial("greenPlastic"),
      this.resources.getMaterial("blueRubber"),
      this.resources.getMaterial("redShiny"),
      this.resources.getMaterial("yellowMatte"),
    ];

    const half = 2;
    let index = -1;

    for (let i = 0; i <= half; i += 1) {
      index += 1;
      let x = i * 1.5;
      this.addCube(materials[index % materials.length], `Cube ${i + 1}`, [x, 0, 0], index);

      if (i !== 0) {
        index += 1;
        x *= -1;
        this.addCube(materials[index % materials.length], `Cube ${x}`, [x, 0, 0], index);
      }
    }
  };
  
  createDebugAxis = () => {
    const cubeMesh = this.resources.getMesh("cube");
    const xAxis = new GameObject("Debug/X Axis");

    xAxis.transform.setPosition(1, 0, 0);
    xAxis.transform.setScale(2, 0.03, 0.03);

    xAxis.addComponent(new MeshRenderer({
      material: this.resources.getMaterial("redUnlit"),
      mesh: cubeMesh,
    }));

    this.scene.add(xAxis);

    const yAxis = new GameObject("Debug/Y Axis");
    yAxis.transform.setPosition(0, 1, 0);
    yAxis.transform.setScale(0.03, 2, 0.03);

    yAxis.addComponent(new MeshRenderer({
      material: this.resources.getMaterial("greenUnlit"),
      mesh: cubeMesh,
    }));

    this.scene.add(yAxis);

    const zAxis = new GameObject("Debug/Z Axis");
    zAxis.transform.setPosition(0, 0, 1);
    zAxis.transform.setScale(0.03, 0.03, 2);

    zAxis.addComponent(new MeshRenderer({
      material: this.resources.getMaterial("blueUnlit"),
      mesh: cubeMesh,
    }));

    this.scene.add(zAxis);
  };

  createDebugLines = () => {
    this.debugLines = new DebugLineRenderer(
      this.renderer.gl,
      this.resources.getShader("debugLine"),
    );
  };
  
  createLight = () => {
    // this.createSun();
    // this.createPointLights();
  };
  
  createMainCamera = () => {
    const cameraObject = new GameObject("Main Camera");
    
    cameraObject.id = "mainCamera";
    cameraObject.persistent = true;
    cameraObject.transform.setPosition(0, 1, 5);
  
    const camera = cameraObject.addComponent(new CameraComponent({
      aspect: this.canvas.width / this.canvas.height,
      far: 100,
      fov: Math.PI / 3,
      near: 0.1,
    }));
  
    camera.lookAt([0, 0, 0]);

    const controller = cameraObject.addComponent(new FreeCameraControllerComponent({
      camera,
      input: this.input,
    }));
  
    this.scene.add(cameraObject);
  
    this.cameraObject = cameraObject;
    this.mainCamera = camera;
    this.mainCameraController = controller;
  };

  createMaterials = () => {
    const gl = this.renderer.gl;
  
    this.resources.setTexture(
      "white",
      Texture2D.createWhite(gl),
    );
  
    this.materialFactory = new MaterialFactory({
      defaultTexture: this.resources.getTexture("white"),
      litShader: this.resources.getShader("lit"),
      unlitShader: this.resources.getShader("unlit"),
    });
  };

  createMeshes = () => {
    const gl = this.renderer.gl;

    this.resources.setMesh("cube", PrimitiveFactory.createCube(gl));
    this.resources.setMesh("plane", PrimitiveFactory.createPlane(gl, {
      size: 10,
      uvScale: 4,
    }));
    this.resources.setMesh("floor", PrimitiveFactory.createPlane(gl, {
      size: 20,
      uvScale: 10,
    }));
    this.resources.setMesh("quad", PrimitiveFactory.createQuad(gl));
  };
  
  createOrbitCamera = () => {
    const cameraObject = new GameObject("Orbit Camera");
    const camera = cameraObject.addComponent(new CameraComponent({
      aspect: this.canvas.width / this.canvas.height,
      far: 100,
      fov: Math.PI / 3,
      near: 0.1,
    }));
    const controller = cameraObject.addComponent(new OrbitCameraControllerComponent({
      camera,
      input: this.input,
      radius: 6,
      target: [0, 0, 0],
    }));
  
    cameraObject.id = "orbitCamera";
    cameraObject.persistent = true;
    this.orbitCamera = camera;
    this.orbitCameraController = controller;
    this.scene.add(cameraObject);
    this.scene.setActiveCamera(camera);
  };

  createPickup = () => {
    const pickup = new GameObject("Floating Pickup");

    pickup.transform.setPosition(0, 1, -2);
    pickup.transform.setUniformScale(0.25);

    pickup.addComponent(new MeshRenderer({
      material: this.materialFactory.createDebug({
        brightness: 2.5,
        tint: [0.2, 1.0, 0.8],
      }),
      mesh: this.resources.getMesh("cube"),
    }));

    pickup.addComponent(new RotateComponent({
      speed: [0.7, 1.4, 0.3],
    }));

    pickup.addComponent(new OscillateComponent({
      amplitude: [0, 0.25, 0],
      frequency: 3.0,
    }));

    this.scene.add(pickup);
  };
  
  createPlanet = () => {
    const cubeMesh = this.resources.getMesh("cube");
    const sun = new GameObject("Sun");
    const planet = new GameObject("Planet");
    const moon = new GameObject("Moon");

    sun.transform.setPosition(0, 1, -4);
    sun.transform.setUniformScale(0.5);

    planet.transform.setPosition(2, 0, 0);
    planet.transform.setUniformScale(0.25);

    moon.transform.setPosition(0.7, 0, 0);
    moon.transform.setUniformScale(0.1);

    sun.addComponent(new MeshRenderer({
      material: this.materialFactory.createLightVisual({
        brightness: 3.0,
        tint: [1.0, 0.8, 0.2],
      }),
      mesh: cubeMesh,
    }));

    sun.addComponent(new DirectionalLight({
      ambientStrength: 0.25,
      color: [1.0, 0.95, 0.85],
      direction: [-0.5, -1.0, -0.5],
      intensity: 1.0,
    }));

    planet.addComponent(new MeshRenderer({
      material: this.materialFactory.createMatte({
        tint: [0.2, 0.5, 1.0],
      }),
      mesh: cubeMesh,
    }));

    moon.addComponent(new MeshRenderer({
      material: this.materialFactory.createMatte({
        tint: [0.8, 0.8, 0.8],
      }),
      mesh: cubeMesh,
    }));

    sun.addComponent(new RotateComponent({
      speed: [0, 0.5, 0],
    }));

    planet.addComponent(new RotateComponent({
      speed: [0, 2.0, 0],
    }));

    moon.addComponent(new RotateComponent({
      speed: [0, 4.0, 0],
    }));

    sun.addChild(planet);
    planet.addChild(moon);

    this.scene.addHierarchy(sun);
  };

  createPointLights = () => {
    const lights = [
      // {
      //   color: [1.0, 0.75, 0.45],
      //   name: "Lamp",
      //   position: [0.0, 1.5, 1.5],
      // },
      {
        color: [1.0, 0.35, 0.2],
        name: "Red Lamp",
        position: [-2.0, 1.5, 1.5],
      },
      {
        color: [0.35, 0.65, 1.0],
        name: "Blue Lamp",
        position: [0.0, 1.5, -1.5],
      },
      {
        color: [0.45, 1.0, 0.45],
        name: "Green Lamp",
        position: [2.0, 1.5, 1.5],
      },
    ];
    const material = this.resources.getMaterial("lamp");
  
    lights.forEach((lightOptions, idx) => {
      const lamp = new GameObject(lightOptions.name);
      const lampVisual = new GameObject(`${lightOptions.name} Visual`);
      const lampMaterial = this.resources.setMaterial(`${lightOptions.name} Material`, material.clone());
  
      lamp.transform.setPosition(...lightOptions.position);
  
      lamp.addComponent(new PointLight({
        color: lightOptions.color,
        constant: 1.0,
        intensity: 2.0,
        linear: 0.14,
        quadratic: 0.07,
      }));

      lamp.addComponent(new OrbitComponent({
        center: [0, 0, 0],
        height: 1.5,
        radius: 2.0,
        speed: 1.0 + idx * 0.5,
      }));

      lamp.addComponent(new LightFlickerComponent({
        baseIntensity: 2.0,
        flickerAmount: 0.4,
        frequency: 7.0,
      }));

      lampVisual.transform.setPosition(0, 0, 0);
      lampVisual.transform.setUniformScale(0.15);
  
      lampMaterial.setVec3("uTint", lightOptions.color);
      lampMaterial.setFloat("uBrightness", 2.0);
  
      lampVisual.addComponent(new MeshRenderer({
        material: lampMaterial,
        mesh: this.resources.getMesh("quad"),
      }));

      lamp.addChild(lampVisual);
  
      this.scene.addHierarchy(lamp);
    });
  };
  
  createSecondCamera = () => {
    const cameraObject = new GameObject("Second Camera");
  
    cameraObject.transform.setPosition(5, 3, 5);
    cameraObject.persistent = true;
  
    const camera = cameraObject.addComponent(new CameraComponent({
      aspect: this.canvas.width / this.canvas.height,
      far: 100,
      fov: Math.PI / 4,
      near: 0.1,
    }));
  
    camera.lookAt([0, 0, 0]);

    const controller = cameraObject.addComponent(new FreeCameraControllerComponent({
      camera,
      input: this.input,
    }));
  
    this.scene.add(cameraObject);
    this.secondCameraController = controller;
    this.secondCamera = camera;
  };

  createShaders = () => {
    const gl = this.renderer.gl;

    this.resources.setShader(
      "lit",
      new Shader(
        gl,
        this.assets.shaders.lit.vertexSource,
        this.assets.shaders.lit.fragmentSource,
      ),
    );

    this.resources.setShader(
      "unlit",
      new Shader(
        gl,
        this.assets.shaders.unlit.vertexSource,
        this.assets.shaders.unlit.fragmentSource,
      ),
    );

    this.resources.setShader(
      "debugLine",
      new Shader(
        gl,
        this.assets.shaders.debugLine.vertexSource,
        this.assets.shaders.debugLine.fragmentSource,
      ),
    );
  };

  createSceneObjects = () => {
    this.createCubes();

    const planeMesh = this.resources.getMesh("plane");
    const ground = new GameObject("Ground");
    const groundMaterial = this.resources.getMaterial("groundMatte");

    ground.transform.setPosition(0, -0.75, 0);

    ground.addComponent(new MeshRenderer({
      material: groundMaterial,
      mesh: planeMesh,
    }));

    this.scene.add(ground);

    const wall = new GameObject("Back Wall");

    wall.transform.setPosition(0, 2, -5);
    wall.transform.setRotation(Math.PI / 2, 0, 0);

    wall.addComponent(new MeshRenderer({
      material: groundMaterial,
      mesh: planeMesh,
    }));

    this.createPlanet();
    this.createPickup();
    this.createPointLights();
    this.createDebugAxis();
  };

  createSun = () => {
    const sun = new GameObject("Sun");

    sun.transform.setPosition(0, 1, -4);
    sun.transform.setUniformScale(0.5);

    // sun.addComponent(new MeshRenderer({
    //   material: this.materialFactory.createLightVisual({
    //     brightness: 3.0,
    //     tint: [1.0, 0.8, 0.2],
    //   }),
    //   mesh: this.resources.getMesh('cube'),
    // }));

    sun.addComponent(new DirectionalLight({
      ambientStrength: 0.25,
      color: [1.0, 0.95, 0.85],
      direction: [-0.5, -1.0, -0.5],
      intensity: 1.0,
    }));

    // sun.addComponent(new RotateComponent({
    //   speed: [0, 0.5, 0],
    // }));

    this.scene.add(sun);
  };

  destroy = () => {
    this.stop();
  
    if (this.input) {
      this.input.destroy();
    }
  
    if (this.scene) {
      this.scene.destroyAll();
    }
    
    this.unloadSceneResources();
    this.destroyResources();
    document.removeEventListener("visibilitychange", this.handleVisibilityChange);
  };

  destroyResources = () => {
    this.resources.destroyAll();
  };

  drawColliderDebug = () => {
    if (!this.debugOptions.drawColliders) {
      return;
    }
  
    const colliders = this.scene.getComponents(ColliderComponent);
  
    colliders.forEach((collider) => {
      const bounds = collider.getBounds();
      const color = this.getColliderDebugColor(collider);
  
      if (typeof bounds.getCorners === "function") {
        this.debugLines.addBoundingBox(bounds, color);

        return;
      }
  
      if (bounds.radius !== undefined) {
        this.debugLines.addBoundingSphere(bounds, color);
      }
    });
  };

  fixedUpdate = (fixedDeltaTime) => {
    const colliders = this.scene.getComponents(ColliderComponent);
  
    this.scene.fixedUpdatePhase(
      fixedDeltaTime,
      UpdatePhase.early,
    );
  
    this.collisionSystem.prepareWorld(colliders);
  
    this.scene.fixedUpdatePhase(
      fixedDeltaTime,
      UpdatePhase.movement,
    );
  
    this.collisionSystem.refreshDynamicWorld();
  
    this.updateCollisionsWithColliders(colliders);
  
    this.scene.fixedUpdatePhases(
      fixedDeltaTime,
      [
        UpdatePhase.normal,
        UpdatePhase.late,
      ],
    );
  };

  getCamera = (id) => {
    const cameraObject = this.scene.findById(id);

    return cameraObject?.getComponent(CameraComponent) ?? null;
  };

  getColliderDebugColor = (collider) => {
    if (collider.isTrigger) {
      return [0, 0.8, 1];
    }
  
    if (collider.movable) {
      return [1, 1, 0];
    }
  
    return [1, 0.2, 0.2];
  };

  handleVisibilityChange = () => {
    if (document.hidden) {
      return;
    }
  
    this.fixedAccumulator = 0;
    this.time.reset();
  };
  
  load = async () => {
    this.assets = await AssetLoader.loadAssets({
      images: {
        brick: "/textures/brick.jpg",
        checker: "/textures/checker.png",
        lamp: "/textures/lamp.png",
      },
      shaders: {
        debugLine: {
          fragment: "/shaders/debug-line.frag",
          vertex: "/shaders/debug-line.vert",
        },
        lit: {
          fragment: "/shaders/lit.frag",
          vertex: "/shaders/lit.vert",
        },
        unlit: {
          fragment: "/shaders/unlit.frag",
          vertex: "/shaders/unlit.vert",
        },
      },
    }, ({ loaded, total }) => {
      console.log(`Loaded ${loaded} of ${total} assets`);
    });

    this.createShaders();
    this.createDebugLines();
    this.createMeshes();
    this.createMaterials();

    this.sceneBuildContext = {
      collisionSystem: this.collisionSystem,
      input: this.input,
      resources: this.resources,
      scene: this.scene,
    };
    this.sceneBuilder = new SceneBuilder({
      componentRegistry: this.componentRegistry,
      context: this.sceneBuildContext,
      scene: this.scene,
    });
    this.sceneResourceLoader = new SceneResourceLoader({
      gl: this.renderer.gl,
      materialFactory: this.materialFactory,
      resources: this.resources,
    });
    this.createMainCamera();
    this.createSecondCamera();
    this.createOrbitCamera();
    // this.createSceneObjects();

    await this.loadScene("/scenes/test-game.scene.json");
    // this.createLight();
  };

  loadScene = async (url) => {
    const sceneDefinition = await AssetLoader.loadJson(url);
    const sceneResources = await this.sceneResourceLoader.load(sceneDefinition);
    const objects = this.sceneBuilder.build(sceneDefinition);

    this.currentSceneResources = sceneResources;
    this.currentSceneUrl = url;

    this.syncRendererWithScene();

    return objects;
  };

  render = () => {
    const camera = this.scene.getActiveCamera();
    const directionalLights = this.scene.getComponents(DirectionalLight);
    const pointLights = this.scene.getComponents(PointLight);
  
    if (!camera) {
      return;
    }
    
    const frustum = camera.getFrustum();
    const renderStats = {
      culled: 0,
      visible: 0,
    };

    camera.setAspect(this.canvas.width / this.canvas.height);

    // this.renderer.beginFrame?.();
    this.renderer.clear();
    this.renderQueues.clear();
    this.debugLines.clear();

    this.scene.render({
      camera,
      debugLines: this.debugLines,
      debugOptions: this.debugOptions,
      directionalLights,
      environment: this.scene.getEnvironment(),
      frustum,
      pointLights,
      renderQueues: this.renderQueues,
      renderStats,
      renderer: this.renderer,
    });
  
    this.renderQueues.render(this.renderer);

    this.renderer.applyDebugLineState();
    this.drawColliderDebug();
    this.debugLines.render(camera);
    this.renderer.resetState();
    // console.log(this.collisionSystem.getStats());
  };

  requestSceneSwitch = async (url) => {
    if (this.isSwitchingScene) {
      return;
    }
  
    this.isSwitchingScene = true;
  
    try {
      await this.switchScene(url);
    } catch (error) {
      console.error(error);
    } finally {
      this.isSwitchingScene = false;
    }
  };

  run = () => {
    this.start();

    requestAnimationFrame(this.tick);
  };

  start = () => {
    this.running = true;
    document.addEventListener("visibilitychange", this.handleVisibilityChange);
  };

  stop = () => {
    this.running = false;
  };

  switchScene = async (url) => {
    if (url === this.currentSceneUrl) {
      return;
    }

    this.clearSceneObjects();
    this.unloadSceneResources();
  
    await this.loadScene(url);
  };

  syncRendererWithScene = () => {
    const backgroundColor = this.scene.getBackgroundColor();
  
    this.renderer.setClearColor(
      backgroundColor[0],
      backgroundColor[1],
      backgroundColor[2],
      backgroundColor[3],
    );
  };

  tick = (timestamp) => {
    if (!this.running) {
      return;
    }

    const deltaTime = Math.min(
      this.time.update(timestamp),
      this.maxFrameDeltaTime,
    );
  
    this.fixedAccumulator += deltaTime;
  
    let fixedSteps = 0;
  
    while (
      this.fixedAccumulator >= this.fixedDeltaTime &&
      fixedSteps < this.maxFixedStepsPerFrame
    ) {
      this.fixedUpdate(this.fixedDeltaTime);
  
      this.fixedAccumulator -= this.fixedDeltaTime;
      fixedSteps += 1;
    }
  
    if (fixedSteps === this.maxFixedStepsPerFrame) {
      this.fixedAccumulator = 0;
    }

    this.frameStats.fixedSteps = fixedSteps;
    this.interpolationAlpha = this.fixedAccumulator / this.fixedDeltaTime;

    this.renderer.resize();
    this.update(deltaTime);
    this.render();
    this.input.endFrame();
    // console.log(this.frameStats.fixedSteps);

    requestAnimationFrame(this.tick);
  };

  unloadSceneResources = () => {
    if (!this.currentSceneResources) {
      return;
    }
  
    this.sceneResourceLoader.unload(this.currentSceneResources);
    this.currentSceneResources = null;
  };

  update = (deltaTime) => {
    if (this.input.keyboard.wasKeyPressed("x")) {
      this.destroy();

      return;
    }
    
    this.updateInputStates();
    this.animateSun();
    this.toggleCamera();
    this.toggleCubes();
    this.toggleLight("Sun", "p");
    this.toggleLight("Lamp", "o");
    this.toggleLight("Blue Lamp", "m");
    this.toggleLight("Green Lamp", "n");
    this.toggleLight("Red Lamp", "b");
    this.toggleDebugObjects();
    this.scene.update(deltaTime);
    this.scene.flushDestroyQueue();
  };

  updateCollisions = () => {
    const colliders = this.scene.getComponents(ColliderComponent);
  
    this.collisionSystem.update(colliders);
  };

  updateCollisionsWithColliders = (colliders) => {
    this.collisionSystem.updatePrepared(colliders);
  };

  updateInputStates = () => {
    if (this.input.keyboard.wasKeyPressed("1")) {
      this.requestSceneSwitch("/scenes/test-game.scene.json");
    }
    
    if (this.input.keyboard.wasKeyPressed("2")) {
      this.requestSceneSwitch("/scenes/test.scene.json");
    }

    if (this.input.keyboard.wasKeyPressed("3")) {
      this.requestSceneSwitch("/scenes/lighting-test.scene.json");
    }

    if (this.input.keyboard.wasKeyPressed(" ")) {
      this.isRotationPaused = !this.isRotationPaused;

      this.scene.gameObjects.forEach((gameObject) => {
        const rotate = gameObject.getComponent(RotateComponent);
    
        if (rotate) {
          rotate.enabled = !this.isRotationPaused;
        }
      });
    }

    if (this.input.keyboard.wasKeyPressed("z")) {
      this.spawnTemporaryCube();
    }

    if (this.input.keyboard.wasKeyPressed('v')) {
      // console.log(this.resources.list(), this.resources.getStats());
      console.log(this.collisionSystem.getStats());
    }

    if (this.input.keyboard.wasKeyPressed("t")) {
      this.debugOptions.drawBoundingBoxes = !this.debugOptions.drawBoundingBoxes;
    }

    if (this.input.keyboard.wasKeyPressed("y")) {
      this.debugOptions.drawBoundingSpheres = !this.debugOptions.drawBoundingSpheres;
    }

    if (this.input.keyboard.wasKeyPressed("u")) {
      this.debugOptions.drawColliders = !this.debugOptions.drawColliders;
    }
  };

  spawnTemporaryCube = () => {
    let cube;
    const id = `${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const materialName = `Temporary Cube ${id} Material`;
    const material = this.resources.setMaterial(materialName, this.materialFactory.createDebug({
      brightness: 2.0,
      tint: [Math.random(), Math.random(), Math.random()],
    }));

    const onDestroyed = () => {
      this.resources.removeMaterial(materialName);
      cube.destroy();
    };

    const x = Math.random() * 4 - 2;
    const z = Math.random() * 4 - 2;
    const objects = [
      {
        components: [
          {
            material: materialName,
            mesh: 'cube',
            type: "MeshRenderer",
          },
          {
            duration: 2.0,
            onDestroyed,
            type: 'DestroyAfterTimeComponent',
          },
          {
            message: `Temporary Debug Cube (${id}) destroyed`,
            type: 'LogOnDestroyComponent',
          },
        ],
        name: `Temporary Cube ${id}`,
        transform: {
          position: [x, 1, z],
          scale: [0.25, 0.25, 0.25],
        },
      }
    ];

    [cube] = this.sceneBuilder.build({ objects });
  };

  animateSun = () => {
    const sun = this.scene.findByName("Sun");

    if (sun) {
      const light = sun.getComponent(DirectionalLight);

      if (light) {
        light.direction = [
          Math.sin(this.time.elapsedTime),
          -1.0,
          Math.cos(this.time.elapsedTime),
        ];
      }
    }
  };

  toggleCamera = () => {
    let activeCamera = this.scene.getActiveCamera();

    if (!activeCamera) {
      this.scene.setActiveCamera(this.mainCamera);

      return;
    }

    if (this.input.keyboard.wasKeyPressed("c")) {
      const sceneCamera = this.getCamera("sceneCamera");
    
      // if (activeCamera === this.mainCamera) {
      //   this.scene.setActiveCamera(this.secondCamera);
      //   this.mainCameraController.enabled = false;
      //   this.secondCameraController.enabled = true;
      //   this.orbitCameraController.enabled = false;
      // }
      if (activeCamera === this.mainCamera) {
        this.scene.setActiveCamera(this.orbitCamera);
        this.mainCameraController.enabled = false;
        // this.secondCameraController.enabled = false;
        this.orbitCameraController.enabled = true;
      } else if (activeCamera === this.orbitCamera) {
        if (sceneCamera) {
          this.scene.setActiveCamera(sceneCamera);
        } else {
          this.scene.setActiveCamera(this.mainCamera);
          this.mainCameraController.enabled = true;
        }
        // this.secondCameraController.enabled = false;
        this.orbitCameraController.enabled = false;
      } else if (sceneCamera && activeCamera === sceneCamera) {
        this.scene.setActiveCamera(this.mainCamera);
        this.mainCameraController.enabled = true;
        this.orbitCameraController.enabled = false;
      } else {
        this.scene.setActiveCamera(this.mainCamera);
        this.mainCameraController.enabled = true;
        this.orbitCameraController.enabled = false;
      }
    }
  };

  toggleCubes = () => {
    if (this.input.keyboard.wasKeyPressed("t")) {
      this.cubes.forEach((cube) => {
        cube.active = !cube.active;
      });
    }
  };

  toggleLight = (name, key) => {
    if (this.input.keyboard.wasKeyPressed(key)) {
      const lightObject = this.scene.findByName(name);
      const lightVisual = this.scene.findByName(`${name} Visual`);
    
      if (lightObject) {
        lightObject.active = !lightObject.active;
      }
      if (lightVisual) {
        lightVisual.active = !lightVisual.active;
      }
    }
  };

  toggleDebugObjects = () => {
    if (this.input.keyboard.wasKeyPressed("g")) {
      this.scene.gameObjects.forEach((gameObject) => {
        if (!gameObject.name.startsWith("Debug/")) {
          return;
        }
    
        gameObject.active = !gameObject.active;
      });
    }
  };
}