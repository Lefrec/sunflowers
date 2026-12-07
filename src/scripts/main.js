import Lenis from "lenis";
import Menu from "./menu.js";
import { splitLines } from "./split.js";
import { setParallax } from "./parallax.js";

const lenis = new Lenis({
  autoRaf: true,
  duration: 1.2,
  wheelMultiplier: 1.4,
});

document.fonts.ready.then(() => {
  new Menu();
  document.querySelectorAll(".--text").forEach((text) => {
    splitLines(text);
  });

  setParallax();
});
