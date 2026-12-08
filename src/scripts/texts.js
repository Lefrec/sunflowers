import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'

gsap.registerPlugin(ScrollTrigger, SplitText)

export default class Texts {
  constructor(element) {
    this.element = element

    this.start()
  }

  start() {
    this.setupSplit()
  }

  setupSplit() {
    this.split = new SplitText(this.element, {
      type: 'lines',
      mask: 'lines',
      linesClass: 'line',
      autoSplit: true,
      onSplit: (self) => this.setupTween(self.lines)
    })
  }

  setupTween(lines) {
    gsap.set(this.element, { visibility: 'visible' })

    return gsap.from(lines, {
      yPercent: 100,
      duration: 1,
      stagger: 0.075,
      ease: 'expo.out',
      delay: this.element.getAttribute('delay'),
      scrollTrigger: {
        trigger: this.element,
        start: 'top bottom',
        once: true
      }
    })
  }
}
