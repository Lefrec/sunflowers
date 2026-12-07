import gsap from "gsap";
import ScrollTrigger from "gsap/src/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function setParallax() {
  const parallax = document.querySelector(".--parallax");

  gsap.to(parallax, {
    scale: 1.2,
    translateY: 100,
    scrollTrigger: {
      trigger: parallax,
      start: "top 0%",
      scrub: true,
      markers: true,
    },
  });
}
