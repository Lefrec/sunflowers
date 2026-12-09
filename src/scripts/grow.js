import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";

import gsap from "gsap";

export default class Grow {
  constructor() {
    this.canvas = document.querySelector(".loader__canvas");
    this.loader = document.querySelector(".loader");
    this.progress = this.loader.querySelector(".loader__progress");
    this.progressFill = this.loader.querySelector(".loader__progress-fill");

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
    this.camera.position.set(0, 0.5, 2);
    this.camera.zoom = 3;
    this.camera.updateProjectionMatrix();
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

    let maxDuration = 0;
    this.anims.forEach((anim) => {
      const action = this.mixer.clipAction(anim);
      maxDuration = Math.max(maxDuration, anim.duration);
      action.setLoop(THREE.LoopPingPong, Infinity);
      action.setEffectiveTimeScale(4);
      action.play();
      action.time = anim.duration / 2;
    });

    this.mixer.update(0);
    const bounds = new THREE.Box3().setFromObject(this.model);
    const size = bounds.getSize(new THREE.Vector3());
    this.model.position.sub(bounds.getCenter(new THREE.Vector3()));

    const viewHeight =
      2 *
      this.camera.position.z *
      Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    const viewWidth = viewHeight * this.camera.aspect;
    this.camera.zoom =
      Math.min(viewHeight / size.y, viewWidth / size.x) * 0.3;
    this.camera.updateProjectionMatrix();

    const loadingProgress = { value: 0 };
    gsap.to(loadingProgress, {
      value: 1,
      duration: Math.max(2, maxDuration),
      ease: "none",
      onUpdate: () => this.updateLoaderProgress(loadingProgress.value),
      onComplete: () => {
        gsap.to(this.loader, {
          autoAlpha: 0,
          duration: 0.45,
          ease: "power1.out",
          onComplete: () => {
            this.loader.hidden = true;
            cancelAnimationFrame(this.frameId);
            window.scrollTo(0, 0);
            document.documentElement.classList.remove("overflow-hidden");
            window.lenis.resize();
            window.lenis.start();
          },
        });
      },
    });
  }

  updateLoaderProgress(progress) {
    const value = Math.round(progress * 100);
    this.progressFill.style.transform = `scaleX(${progress})`;
    this.progress.setAttribute("aria-valuenow", value);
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
    this.timer.update();
    const delta = Math.min(this.timer.getDelta(), 0.1);
    if (this.mixer) {
      this.mixer.update(delta);
    }
  }
}
