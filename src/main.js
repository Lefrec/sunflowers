import Lenis from "lenis";
import Menu from "./scripts/menu.js";
import Texts from "./scripts/texts.js";
import Parallax from "./scripts/parallax.js";
import Sketch from "./scripts/sketch.js";
import Gallery from "./scripts/gallery.js";
import Grow from "./scripts/grow.js";

window.history.scrollRestoration = "manual";
window.scrollTo(0, 0);

const lenis = new Lenis({
  autoRaf: true,
  duration: 1.2,
  wheelMultiplier: 1.4,
});

lenis.stop();
window.lenis = lenis;

document.fonts.ready.then(() => {
  new Menu();
  const parallax = document.querySelectorAll(".--parallax");
  parallax.forEach((item) => {
    new Parallax(item);
  });
  const texts = document.querySelectorAll(".--text");
  texts.forEach((item) => {
    new Texts(item);
  });

  const gallery = new Gallery(document.querySelector(".gallery"));
  gallery.start();

  new Sketch();
  new Grow();
});
