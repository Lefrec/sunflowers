export default class Menu {
    constructor() {
        this.header = document.querySelector('.header')
        this.menu = document.querySelector('.menu')
        this.toggler = document.querySelector('.header__toggler')

        this.html = document.querySelector('html')

        this.is_open = false

        this.start()
    }

    start() {
        this.toggler.addEventListener("click", () => {
            this.is_open = !this.is_open
            this.toggle()
        })

        this.setupDelays()
        console.log(window.lenis)
    }

    toggle() {
        if (this.is_open) {
            this.header.classList.add('--is-active')
            this.menu.classList.add('--is-active')
            window.lenis.stop()
        } else {
            this.header.classList.remove('--is-active')
            this.menu.classList.remove('--is-active')
            window.lenis.start()
        }
    }

    setupDelays() {
        this.rows = this.menu.querySelectorAll('.menu__row')
        let delay = 0.1
        this.rows.forEach((row, index) => {
            row.style.setProperty('--delay', `${delay}s`)
            delay += 0.1

            // if last index
            if (index == (this.rows.length -1)) {
                this.menu.style.setProperty('--delay', `${delay}s`)
            }
        })
    }
}
