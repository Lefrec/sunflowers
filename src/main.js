import Lenis from 'lenis'
import Menu from './scripts/menu.js'
import Texts from './scripts/texts.js'

const lenis = new Lenis({
  autoRaf: true,
  duration: 1.2,
  wheelMultiplier: 1.4,
})


document.fonts.ready.then(() => {
  new Menu()
  const texts = document.querySelectorAll('.--text')
  texts.forEach(item => {
    new Texts(item)
  })
})
