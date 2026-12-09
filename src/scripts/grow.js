import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";

import gsap from "gsap";

import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default class Grow {
  constructor() {
    this.canvas = document.querySelector(".loader__canvas");
    this.loader = document.querySelector(".loader");
    this.reveal = this.loader.querySelector(".loader__reveal");
    this.revealGroup = this.loader.querySelector(".loader__title-zoom");
    this.revealO = this.loader.querySelector(".loader__title-o");
    this.actions = [];
    this.finishedActions = [];
    this.flowerAnimationFinished = false;
    this.cameraAnimationFinished = false;
    this.revealStarted = false;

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
    this.reveal.classList.remove("invisible");
    this.canvas.classList.remove("invisible");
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
      this.model.scale.set(2, 2, 2)
      this.model.position.set(0, -0.5, 0)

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

    this.flowerAnimationFinished = this.actions.length === 0;

    this.mixer.addEventListener("finished", (action) => {
      this.finishedActions.push(action);

      if (this.finishedActions.length === this.actions.length) {
        this.flowerAnimationFinished = true;
        this.finishIfReady();
      }
    });

    const cameraTl = gsap.timeline({
      onComplete: () => {
        this.cameraAnimationFinished = true;
        this.finishIfReady();
      },
    });
  }

  finishIfReady() {
    if (
      this.revealStarted ||
      !this.flowerAnimationFinished ||
      !this.cameraAnimationFinished
    ) {
      return;
    }

    this.revealStarted = true;
    const oBounds = this.revealO.getBoundingClientRect();
    const oCenterX = oBounds.left + oBounds.width / 2;
    const oCenterY = oBounds.top + oBounds.height / 2;
    const zoomScale =
      Math.max(
        window.innerWidth / oBounds.width,
        window.innerHeight / oBounds.height,
      ) * 5;
    const zoom = { scale: 1, progress: 0 };

    gsap
      .timeline({
        onComplete: () => {
          this.loader.hidden = true;
          cancelAnimationFrame(this.frameId);
          window.scrollTo(0, 0);
          document.documentElement.classList.remove("overflow-hidden");
          window.lenis.resize();
          window.lenis.start();
        },
      })
      .to(this.loader, {
        autoAlpha: 0,
        duration: 1,
        ease: "power1.inOut",
      });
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
    this.frameId = requestAnimationFrame(() => this.render());
  }

  update() {
    if (this.mixer) {
      this.mixer.update(1 / 60);
    }
  }
}
