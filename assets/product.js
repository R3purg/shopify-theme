/*
  © 2024 KondaSoft
  https://www.kondasoft.com
*/

class ProductForm extends HTMLElement {
  constructor () {
    super()

    this.form = this.querySelector('form')
    this.productOptions = this.form.querySelectorAll('.product-options [name*="option"]')
    this.atcBtn = this.form.querySelector('.btn-atc')
    this.buyBtn = this.form.querySelector('.btn-buy')

    this.form.addEventListener('submit', event => this.onSubmit(event))

    this.productOptions.forEach(elem =>
      elem.addEventListener('change', event => this.onChangeProductOption(event)))

    this.buyBtn?.addEventListener('click', event => this.onClickBuyBtn(event))
  }

  async onChangeProductOption (event) {
    event.preventDefault()

    const selectedOptions = []

    this.productOptions.forEach(elem => {
      if (elem.type === 'radio' && elem.checked) {
        selectedOptions.push(elem.value)
      } else if (elem.type === 'select-one') {
        selectedOptions.push(elem.value)
      }
    })

    // console.log(selectedOptions)

    const selectedVariant = JSON.parse(this.form.dataset.variants).find(variant =>
      JSON.stringify(variant.options) === JSON.stringify(selectedOptions)
    )

    console.log(selectedVariant)

    this.updateOptionLabels(selectedOptions)
    this.adjustPricing(selectedVariant)
    this.adjustButtons(selectedVariant)

    if (selectedVariant) {
      this.querySelector('[name="id"]').value = selectedVariant.id

      if (this.closest('.product-main')) {
        const url = new URL(window.location)
        url.searchParams.set('variant', selectedVariant.id)
        window.history.replaceState({}, '', url)
      }

      window.dispatchEvent(new CustomEvent('kt.product.variant.change', {
        detail: selectedVariant
      }))
    }
  }

  adjustPricing (selectedVariant) {
    if (!selectedVariant) return

    const comparePrice = this.form.querySelector('.product-price-compare')
    const finalPrice = this.form.querySelector('.product-price-final')
    const compareBadge = this.form.querySelector('.product-sale-badge')
    const soldOutBadge = this.form.querySelector('.product-sold-out-badge')

    if (selectedVariant.compare_at_price > selectedVariant.price) {
      comparePrice.textContent = window.Shopify.formatMoney(selectedVariant.compare_at_price)
      comparePrice.removeAttribute('hidden')
      finalPrice.innerHTML = `<span class="visually-hidden">${window.theme.locales.product.sale_price}}</span>${window.Shopify.formatMoney(selectedVariant.price)}`
      finalPrice.classList.add('product-price-final-sale')
      compareBadge.removeAttribute('hidden')
      if (compareBadge.dataset.discountType === 'percentage') {
        const savings = 100 - (Math.round(selectedVariant.price / selectedVariant.compare_at_price * 100)) + '%'
        compareBadge.textContent = `${window.theme.locales.product.save} ${savings}`
      } else {
        const savings = window.Shopify.formatMoney(selectedVariant.compare_at_price - selectedVariant.price)
        compareBadge.textContent = `${window.theme.locales.product.save} ${savings}`
      }
    } else {
      comparePrice.textContent = ''
      comparePrice.setAttribute('hidden', 'hidden')
      finalPrice.innerHTML = window.Shopify.formatMoney(selectedVariant.price)
      finalPrice.classList.remove('product-price-final-sale')
      compareBadge.textContent = ''
      compareBadge.setAttribute('hidden', 'hidden')
    }

    if (selectedVariant.available) {
      soldOutBadge.setAttribute('hidden', 'hidden')
    } else {
      soldOutBadge.removeAttribute('hidden')
    }
  }

  // Shows the chosen value next to each option name and dims values with no stock.
  updateOptionLabels (selectedOptions) {
    const variants = JSON.parse(this.form.dataset.variants)

    this.querySelectorAll('.product-options .product-option').forEach((option, index) => {
      const label = option.querySelector('[data-option-value]')
      if (label) label.textContent = selectedOptions[index]

      option.querySelectorAll('input[type="radio"]').forEach(radio => {
        const wanted = selectedOptions.map((value, i) => i === index ? radio.value : value)
        const available = variants.some(variant => variant.available && variant.options.every((value, i) => value === wanted[i]))
        radio.nextElementSibling.classList.toggle('is-unavailable', !available)
      })
    })
  }

  adjustButtons (selectedVariant) {
    const available = Boolean(selectedVariant?.available)
    const locale = window.theme.locales.product
    const stickyBtn = document.querySelector(`sticky-add-to-cart button[form="${this.form.getAttribute('id')}"]`)

    let label = locale.unavailable
    if (selectedVariant) label = available ? locale.add_to_cart : locale.sold_out

    let atcLabel = label
    if (available && this.atcBtn.hasAttribute('data-show-price')) {
      atcLabel = `${label} — ${window.Shopify.formatMoney(selectedVariant.price)}`
    }

    this.atcBtn.textContent = atcLabel
    this.atcBtn.disabled = !available
    if (this.buyBtn) this.buyBtn.disabled = !available
    if (stickyBtn) {
      stickyBtn.textContent = label
      stickyBtn.disabled = !available
    }
    this.querySelector('.product-stock-message')?.toggleAttribute('hidden', !available)
  }

  async onSubmit (event) {
    event.preventDefault()

    // The sticky bar submits this form too, so ignore repeat presses while adding.
    if (this.atcBtn.disabled) return

    const label = this.atcBtn.innerHTML
    this.atcBtn.classList.add('loading')
    this.atcBtn.disabled = true
    this.atcBtn.setAttribute('aria-busy', 'true')

    const formData = new FormData(this.form)

    await document.querySelector('cart-container').add(formData)

    this.atcBtn.innerHTML = label
    this.atcBtn.classList.remove('loading')
    this.atcBtn.disabled = false
    this.atcBtn.setAttribute('aria-busy', 'false')
  }

  onClickBuyBtn () {
    this.buyBtn.classList.add('loading')
    const variantId = this.form.querySelector('[name="id"]').value
    const qty = Number(this.form.querySelector('input[name="quantity"]')?.value || 1)
    window.location.href = `/cart/${variantId}:${qty}`
  }
}
customElements.define('product-form', ProductForm)

class QuickAdd extends HTMLElement {
  constructor () {
    super()

    this.addEventListener('submit', event => this.onSubmit(event))

    this.addEventListener('click', event => {
      if (!event.target.closest('[data-pick-size]')) return

      this.classList.add('is-picking')
      this.querySelector('.product-card__size:not([disabled])')?.focus()
    })
  }

  async onSubmit (event) {
    event.preventDefault()

    const button = event.submitter
    if (!button) return

    const formData = new FormData(event.target)
    formData.set('id', button.value)

    button.disabled = true
    const added = await document.querySelector('cart-container').add(formData, { open: false })
    button.disabled = false

    this.classList.remove('is-picking')
    if (added) this.showAdded()
  }

  showAdded () {
    const label = this.querySelector('.product-card__add')
    this.label = this.label || label.textContent
    this.querySelector('details')?.removeAttribute('open')
    label.textContent = this.dataset.addedLabel

    clearTimeout(this.timer)
    this.timer = setTimeout(() => { label.textContent = this.label }, 1400)
  }
}
customElements.define('quick-add', QuickAdd)

class ProductMediaGallery extends HTMLElement {
  constructor () {
    super()

    this.thumbs = this.querySelectorAll('.product-thumb')

    /** @type {Swiper} */
    this.main = new window.Swiper(this.querySelector('.swiper-main'), {
      speed: Number(this.dataset.speed),
      initialSlide: Number(this.dataset.initialSlide),
      on: { slideChange: swiper => this.markActive(swiper.activeIndex) }
    })

    this.thumbs.forEach(thumb =>
      thumb.addEventListener('click', () => this.main.slideTo(Number(thumb.dataset.slide))))

    this.listenVariantChange()
  }

  markActive (index) {
    this.thumbs.forEach((thumb, i) => thumb.setAttribute('aria-current', String(i === index)))
  }

  listenVariantChange () {
    window.addEventListener('kt.product.variant.change', (event) => {
      const selectedVariant = event.detail

      if (selectedVariant.featured_media) {
        this.main.slideTo(selectedVariant.featured_media.position - 1)
      }
    }, false)
  }
}
customElements.define('product-media-gallery', ProductMediaGallery)

class StickyAddToCart extends HTMLElement {
  constructor () {
    super()

    window.addEventListener('kt.product.variant.change', (event) => {
      const variant = event.detail
      this.querySelector('[data-price]').textContent = window.Shopify.formatMoney(variant.price)

      const image = this.querySelector('img')
      const source = variant.featured_media?.preview_image?.src
      if (image && source) {
        image.removeAttribute('srcset')
        image.src = `${source}${source.includes('?') ? '&' : '?'}width=88`
      }
    })
  }
}
customElements.define('sticky-add-to-cart', StickyAddToCart)

// Shopify Subscriptions app
const adjustShopifySubscriptionsStyling = () => {
  document.querySelectorAll('.shopify_subscriptions_app_block [type="radio"]').forEach(radio => {
    radio.classList.add('form-check-input')
  })
}
adjustShopifySubscriptionsStyling()
window.addEventListener('kt.product.quick_view.modal_shown', adjustShopifySubscriptionsStyling)
