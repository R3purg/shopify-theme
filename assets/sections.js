/*
  © 2024 KondaSoft
  https://www.kondasoft.com
*/

class Navbar extends HTMLElement {
  constructor () {
    super()

    this.handleDropdownsBackdrop()
  }

  handleDropdownsBackdrop () {
    this.querySelectorAll('#navbar-desktop .dropdown-toggle').forEach(dropdown => {
      dropdown.addEventListener('hidden.bs.dropdown', () => {
        if (!document.querySelector('#navbar-desktop .dropdown-toggle.show')) {
          document.body.classList.remove('navbar-dropdown-open')
        }
      })
      dropdown.addEventListener('show.bs.dropdown', () => {
        document.body.classList.add('navbar-dropdown-open')
      })
    })
  }
}
customElements.define('navbar-wrapper', Navbar)

class ProductScroller extends HTMLElement {
  constructor () {
    super()

    this.addEventListener('click', event => {
      const button = event.target.closest('[data-scroll]')
      if (!button) return

      const track = this.querySelector('.product-track')
      const step = track.firstElementChild?.offsetWidth || track.offsetWidth
      track.scrollBy({ left: Number(button.dataset.scroll) * (step + 20) })
    })
  }
}
customElements.define('product-scroller', ProductScroller)
