import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";

import gsap from "gsap";

import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default class Grow {
  constructor() {
    this.canvas = document.querySelector(".loader__canvas");
    this.loader = document.querySelector(".loader");
    this.revealSvg = this.loader.querySelector(".loader__reveal");
    this.revealText = this.loader.querySelector(".loader__title");
    this.revealGroup = this.loader.querySelector(".loader__title-zoom");
    this.revealO = this.loader.querySelector(".loader__title-o");
    this.revealOFill = this.loader.querySelector(".loader__title-o-fill");
    this.revealProgress = this.loader.querySelector(".loader__title-progress");
    this.revealUnfilledProgress = this.loader.querySelector(
      ".loader__title-unfilled-progress",
    );
    this.actions = [];
    this.finishedActions = [];
    this.flowerAnimationFinished = false;
    this.cameraAnimationFinished = false;
    this.cameraProgress = 0;
    this.loadingProgress = 0;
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
    this.revealSvg.classList.remove("invisible");
    this.loader.classList.remove("bg-white");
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
      this.model.scale.set(1.5, 1.5, 1.5)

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
    cameraTl.eventCallback("onUpdate", () => {
      this.cameraProgress = cameraTl.progress();
      this.updateLoaderProgress();
    });

    cameraTl.to(this.camera.position, {
      z: 0.8,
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

  finishIfReady() {
    if (
      this.revealStarted ||
      !this.flowerAnimationFinished ||
      !this.cameraAnimationFinished
    ) {
      return;
    }

    this.revealStarted = true;
    this.updateLoaderProgress();
    const oBounds = this.revealO.getBBox();
    const oCenterX = oBounds.x + oBounds.width / 2;
    const oCenterY = oBounds.y + oBounds.height / 2;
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
      .to(zoom, {
        scale: zoomScale,
        progress: 1,
        duration: 1.5,
        ease: "power3.inOut",
        onUpdate: () => {
          const centerX =
            oCenterX +
            (window.innerWidth / 2 - oCenterX) * zoom.progress;
          const centerY =
            oCenterY +
            (window.innerHeight / 2 - oCenterY) * zoom.progress;
          const x = centerX - oCenterX * zoom.scale;
          const y = centerY - oCenterY * zoom.scale;

          this.revealGroup.setAttribute(
            "transform",
            `matrix(${zoom.scale} 0 0 ${zoom.scale} ${x} ${y})`,
          );
        },
      })
      .to(this.loader, {
        autoAlpha: 0,
        duration: 0.45,
        ease: "power1.out",
      });
  }

  updateLoaderProgress() {
    const flowerProgress = this.actions.length
      ? this.actions.reduce((progress, action) => {
          const duration = action.getClip().duration;
          return Math.min(
            progress,
            duration > 0 ? action.time / duration : 1,
          );
        }, 1)
      : 1;

    this.loadingProgress = Math.max(
      0,
      Math.min(flowerProgress, this.cameraProgress, 1),
    );

    const w = this.canvas.clientWidth;
    if (this.loadingProgress === 1) {
      this.revealProgress.setAttribute("x", 0);
      this.revealProgress.setAttribute("width", w);
      this.revealUnfilledProgress.setAttribute("x", w);
      this.revealUnfilledProgress.setAttribute("width", 0);
      return;
    }

    const titleBounds = this.revealGroup.getBBox();
    this.revealProgress.setAttribute("x", titleBounds.x);
    this.revealUnfilledProgress.setAttribute(
      "x",
      titleBounds.x + titleBounds.width * this.loadingProgress,
    );
    this.revealUnfilledProgress.setAttribute(
      "width",
      w - titleBounds.x - titleBounds.width * this.loadingProgress,
    );
    this.revealProgress.setAttribute(
      "width",
      titleBounds.width * this.loadingProgress,
    );
  }

  resize() {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.revealSvg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    this.revealProgress.setAttribute("height", h);
    this.revealUnfilledProgress.setAttribute("height", h);
    this.revealText.setAttribute("x", w / 2);
    this.revealText.setAttribute("y", h * 0.4);
    this.revealText.setAttribute(
      "font-size",
      Math.max(30, Math.min(w * 0.12, 120)),
    );

    const oBounds = this.revealO.getBBox();
    this.revealOFill.setAttribute("cx", oBounds.x + oBounds.width / 2);
    this.revealOFill.setAttribute("cy", oBounds.y + oBounds.height * 0.56);
    this.revealOFill.setAttribute(
      "r",
      Math.min(oBounds.width, oBounds.height) * 0.34,
    );
    this.updateLoaderProgress();
  }

  render() {
    this.update();
    this.renderer.render(this.scene, this.camera);
    this.frameId = requestAnimationFrame(() => this.render());
  }

  update() {
    if (this.mixer) {
      this.mixer.update(1 / 60);
      this.updateLoaderProgress();
    }
  }
}
