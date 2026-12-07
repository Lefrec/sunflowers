import gsap from "gsap";
import SplitText from "gsap/src/SplitText";

gsap.registerPlugin(SplitText);

export function splitLines() {
  let split = SplitText.create(".--text", { type: "lines" });
  console.log(split);

  gsap.from(split.lines, {
    duration: 0.5,
    yPercent: 100,
    autoAlpha: 0,
    stagger: 0.1,
  });
}
