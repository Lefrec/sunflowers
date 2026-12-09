import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";

import gsap from "gsap";

import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default class Grow {
  constructor() {
    this.canvas = document.querySelector(".loader__canvas");
    this.loader = document.querySelector(".loader");

    this.start();
  }

  start() {
    this.setup();
  }

  setup() {
    this.timer = new THREE.Timer();
    this.timer.connect(document);

    this.scene = new THREE.Scene();

    this.addCamera();

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
    });

    this.mixer;

    this.addLights();
    this.addModel();

    this.resize();
    this.render();

    window.addEventListener("resize", () => this.resize());
  }

  addCamera() {
    this.camera = new THREE.PerspectiveCamera(
      75,
      innerWidth / innerHeight,
      0.1,
      100,
    );
    this.camera.position.z = 2;
    this.camera.zoom = 1;
  }

  addLights() {
    this.light = new THREE.AmbientLight(0xffffff, 2);
    this.scene.add(this.light);
  }

  addModel() {
    new GLTFLoader().load("/src/assets/flower_anim.glb", (gltf) => {
      this.model = gltf.scene;
      this.anims = gltf.animations;
      this.scene.add(this.model);

      this.setupAnim();
    });
  }

  setupAnim() {
    this.mixer = new THREE.AnimationMixer(this.model);

    this.maxDur = 0;

    this.actions = this.anims.map((anim) => {
      const action = this.mixer.clipAction(anim);
      this.maxDur = Math.max(this.maxDur, anim.duration);
      action.setLoop(THREE.LoopOnce);
      action.clampWhenFinished = true;
      action.play();
      return action;
    });

    this.finishedActions = [];

    this.mixer.addEventListener("finished", (action) => {
      this.finishedActions.push(action);

      if (this.finishedActions.length === this.actions.length) {
        this.onFinish();
      }
    });

    const cameraTl = gsap.timeline({});

    cameraTl.to(this.camera.position, {
      z: 1,
      y: 1.5,
      duration: 2,
      ease: "power1.inOut",
    });

    cameraTl.to(this.camera.rotation, {
      x: -Math.PI / 4,
      duration: 2,
      ease: "power1.inOut",
      delay: -2,
    });
  }

  onFinish() {
    console.log("finished anim");
    // this.loader.classList.add('invisible')
  }

  resize() {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  render() {
    this.update();
    this.renderer.render(this.scene, this.camera);
    requestAnimationFrame(() => this.render());
  }

  update() {
    if (this.mixer) {
      this.mixer.update(1 / 60);
    }
  }
}
