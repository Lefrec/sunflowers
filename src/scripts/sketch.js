import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";

import gsap from "gsap";

import { ScrollTrigger } from "gsap/ScrollTrigger";
import { deltaTime } from "three/tsl";

gsap.registerPlugin(ScrollTrigger);

export default class Sketch {
  constructor() {
    this.canvas = document.querySelector(".model canvas");

    this.start();
  }

  start() {
    this.setup();
  }

  setup() {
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
    this.camera.position.z = 1;
    this.camera.zoom = 1.8525;
  }

  addLights() {
    this.light = new THREE.AmbientLight(0xffffff, 2);
    this.scene.add(this.light);
  }

  addModel() {
    new GLTFLoader().load("/src/assets/model.glb", (gltf) => {
      this.model = gltf.scene;
      this.anims = gltf.animations;
      this.scene.add(this.model);
      this.model.position.set(0.5, -0.07, 0);
      this.model.scale.setScalar(3);
      this.model.rotation.set(0, -1.15, -0.08);

      this.setupAnim();
      this.setupTween();
    });
  }

  setupAnim() {
    this.mixer = new THREE.AnimationMixer(this.model);
    console.log(this.anims);

    console.log(this.mixer);

    this.anims.forEach((anim) => {
      this.mixer.clipAction(anim).play();
    });

    const animDuration = this.anims[0].duration;

    ScrollTrigger.create({
      trigger: ".model",
      start: "top top",
      end: "bottom top",
      ease: "sine.out",
      scrub: 1,
      markers: true,
      onUpdate: (self) =>
        this.mixer.setTime((self.progress * animDuration) / 2),
    });
  }

  setupTween() {
    console.log(this.model);
    const stem = this.model.getObjectByName("stem_pivot");

    gsap.fromTo(
      this.model.scale,
      {
        x: 10,
        y: 10,
        z: 10,
      },
      {
        x: 3,
        y: 3,
        z: 3,
        ease: "power2.out",
        scrollTrigger: {
          trigger: ".model",
          start: "top bottom",
          end: "top top",
          scrub: 1,
          markers: true,
        },
      },
    );

    gsap.to(stem.rotation, {
      y: Math.PI / 2,
      ease: "power1.out",
      scrollTrigger: {
        trigger: ".model",
        start: "top top",
        end: "bottom center",
        pin: true,
        scrub: 1,
        markers: true,
      },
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
    requestAnimationFrame(() => this.render());
  }

  update() {}
}
