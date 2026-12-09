import gsap from "gsap";
import SplitText from "gsap/src/SplitText";
import ScrollTrigger from "gsap/src/ScrollTrigger";

gsap.registerPlugin(SplitText, ScrollTrigger);

export function splitLines(text) {
  let split = SplitText.create(text, { type: "lines" });

  gsap.from(split.lines, {
    duration: 0.5,
    yPercent: 100,
    autoAlpha: 0,
    stagger: 0.1,
    scrollTrigger: {
      trigger: split.lines,
      start: "top 80%",
      once: true,
      // markers: true,
    },
  });
}
