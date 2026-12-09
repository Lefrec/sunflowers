import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { CustomEase } from "gsap/CustomEase";

gsap.registerPlugin(Flip, CustomEase);

CustomEase.create(
  "bricks",
  "M0,0 C0.033,0.103 0.2,1 0.2,1 0.404,0.499 0.5,1 0.5,1 0.651,0.755 0.717,1 0.717,1 0.836,0.878 0.838,1 0.838,1 0.878,0.951 0.922,1 0.922,1 0.937,0.98 0.965,1 0.965,1 0.98,0.981 0.995,1 1,1 ",
);

CustomEase.create(
  "screamer",
  "M0,0 C0.126,0.382 0.282,0.674 0.44,0.822 0.564,0.939 0.807,0.993 0.807,0.993 0.839,0.993 0.809,-0.284 0.841,-0.282 0.862,-0.28 0.9,1 0.9,1 0.9,1 0.988,1 1,1 ",
);

export default class Gallery {
  constructor(element) {
    this.items = element.querySelectorAll(".gallery__item");
    this.thumbs = element.querySelectorAll(".gallery__empty--small");
    this.big = element.querySelector(".gallery__empty--big");
    this.images = element.querySelectorAll(".gallery__item img");
    this.IS_OPEN = false;

    this.start();
  }

  start() {
    this.images.forEach((image) => {
      image.addEventListener("click", () => this.open(image));
    });
    this.big.addEventListener("click", () => this.close());
  }

  open(image) {
    if (!this.IS_OPEN) {
      this.IS_OPEN = true;
      window.lenis.stop();
      this.move(this.thumbs);
    }
    this.show(image);
  }

  close() {
    if (!this.IS_OPEN) return;
    this.IS_OPEN = false;
    window.lenis.start();
    this.move(this.items);
    this.hide();
  }

  // Flip : les images passent de la grille aux miniatures, et inversement
  move(containers) {
    const imagesState = Flip.getState(this.images);

    this.images.forEach((image, index) => {
      containers[index].append(image);
    });

    Flip.from(imagesState, {
      duration: 1,
      absolute: true,
      zIndex: 20,
      stagger: -0.025,
      ease: "bricks",
    });
  }

  // La grande image monte depuis le bas, par-dessus la précédente
  show(image) {
    const slide = document.createElement("div");
    slide.className = "overflow-hidden bg-black";
    const big = image.cloneNode();
    big.removeAttribute("style");
    slide.append(big);
    this.big.append(slide);

    gsap.from(slide, {
      duration: 1.2,
      ease: "expo.inOut",
      yPercent: 100,
      onComplete: () => slide.previousElementSibling?.remove(),
    });
    gsap.from(big, { duration: 1.2, ease: "expo.inOut", yPercent: -50 });
  }

  // La dernière image redescend, les précédentes s'effacent, puis on retire tout
  hide() {
    const slides = [...this.big.children];
    const slide = slides.pop();
    gsap.to(slides, { opacity: 0, duration: 0.3 });
    gsap.to(slide, {
      duration: 1.2,
      ease: "expo.inOut",
      yPercent: 100,
      overwrite: true,
      onComplete: () => [...slides, slide].forEach((s) => s.remove()),
    });
    gsap.to(slide.firstElementChild, {
      duration: 1.2,
      ease: "expo.inOut",
      yPercent: -50,
      overwrite: true,
    });
  }
}
