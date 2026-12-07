import Lenis from 'lenis'
import Menu from './scripts/menu.js'

const lenis = new Lenis({
  autoRaf: true,
  duration: 1.2,
  wheelMultiplier: 1.4,
})


document.fonts.ready.then(() => {
  new Menu()
})
