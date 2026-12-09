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
    this.finishedActions = [];
    this.flowerAnimationFinished = false;
    this.cameraAnimationFinished = false;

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
    this.canvas.style.mask = "url(#loader-title-mask)";
    this.canvas.style.webkitMask = "url(#loader-title-mask)";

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

  finishIfReady() {
    if (!this.flowerAnimationFinished || !this.cameraAnimationFinished) {
      return;
    }

    const oBounds = this.revealO.getBBox();
    const oCenterX = oBounds.x + oBounds.width / 2;
    const oCenterY = oBounds.y + oBounds.height / 2;
    const zoomScale =
      Math.max(
        window.innerWidth / oBounds.width,
        window.innerHeight / oBounds.height,
      ) * 2.5;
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
        duration: 2.3,
        ease: "power2.in",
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

  resize() {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.revealSvg.setAttribute("viewBox", `0 0 ${w} ${h}`);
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
