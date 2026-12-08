import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export default class Parallax {
  constructor(element) {
    this.element = element

    this.start()
  }

  start() {
    this.setupTween()
    this.setupTrigger()
  }

  setupTween() {
    gsap.set(this.element, {
      height: '120%',
      yPercent: -50
    })

    this.tween = gsap.to(this.element, {
      yPercent: 0,
      scale: 1.1,
      ease: "none"
    })
  }

  setupTrigger() {
    this.trigger = ScrollTrigger.create({
      trigger: this.element,
      start: "top bottom",
      end: "bottom top",
      scrub: true,
      // markers: true,
      animation: this.tween
    })
  }
}
