import gsap from 'gsap'
import { Flip } from 'gsap/Flip'

gsap.registerPlugin(Flip)

export default class Gallery {
  constructor(element) {
    this.items = element.querySelectorAll('.gallery__item')
    this.thumbs = element.querySelectorAll('.gallery__empty--small')
    this.big = element.querySelector('.gallery__empty--big')
    this.images = element.querySelectorAll('.gallery__item img')
    this.IS_OPEN = false

    this.start()
  }

  start() {
    this.images.forEach((image) => {
      image.addEventListener('click', () => this.open(image))
    })
    this.big.addEventListener('click', () => this.close())
  }

  open(image) {
    if (!this.IS_OPEN) {
      this.IS_OPEN = true
      window.lenis.stop()
      this.move(this.thumbs)
    }
    this.show(image)
  }

  close() {
    if (!this.IS_OPEN) return
    this.IS_OPEN = false
    window.lenis.start()
    this.move(this.items)
    this.hide()
  }

  // Flip : les images passent de la grille aux miniatures, et inversement
  move(containers) {
    // À compléter
  }

  // La grande image monte depuis le bas, par-dessus la précédente
  show(image) {
    const slide = document.createElement('div')
    slide.className = 'overflow-hidden bg-black'
    const big = image.cloneNode()
    big.removeAttribute('style')
    slide.append(big)
    this.big.append(slide)

    gsap.from(slide, {
      duration: 1.2,
      ease: 'expo.inOut',
      yPercent: 100,
      onComplete: () => slide.previousElementSibling?.remove()
    })
    gsap.from(big, { duration: 1.2, ease: 'expo.inOut', yPercent: -50 })
  }

  // La dernière image redescend, les précédentes s'effacent, puis on retire tout
  hide() {
    const slides = [...this.big.children]
    const slide = slides.pop()
    gsap.to(slides, { opacity: 0, duration: 0.3 })
    gsap.to(slide, {
      duration: 1.2,
      ease: 'expo.inOut',
      yPercent: 100,
      overwrite: true,
      onComplete: () => [...slides, slide].forEach((s) => s.remove())
    })
    gsap.to(slide.firstElementChild, { duration: 1.2, ease: 'expo.inOut', yPercent: -50, overwrite: true })
  }
}
