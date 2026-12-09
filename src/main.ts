declare global {
  interface Window {
    navigate: (page: string) => void
    goHome: () => void
    togglePhase: (el: HTMLElement) => void
    toggleRail: () => void
    collapseRail: () => void
    activatePrinciple: (card: HTMLElement) => void
    selectTier: (el: HTMLElement) => void
    submitForm: () => void
    toggleSideNav: () => void
  }
}

let currentPage: string = 'home'

function togglePhase(el: HTMLElement): void {
  const isOpen = el.classList.contains('open')
  document.querySelectorAll<HTMLElement>('.phase-item.open').forEach(i => i.classList.remove('open'))
  if (!isOpen) el.classList.add('open')
}

// Legacy left rail (replaced by the shared site nav on 2026-12-08); kept null-safe for old markup.
function toggleRail(): void {
  const rail = document.getElementById('icon-rail')
  const expanded = rail?.classList.toggle('expanded') ?? false
  document.getElementById('rail-overlay')?.classList.toggle('visible', expanded)
}

function collapseRail(): void {
  document.getElementById('icon-rail')?.classList.remove('expanded')
  document.getElementById('rail-overlay')?.classList.remove('visible')
}

// Shared site nav: glass bar that deepens on scroll + full-screen menu under 960px.
function setupNav(): void {
  const bar = document.getElementById('fls-nav')
  const menu = document.getElementById('fls-menu')
  const toggle = bar?.querySelector<HTMLButtonElement>('.fls-nav-toggle')
  if (!bar || !menu || !toggle) return

  bar.classList.add('has-js')
  toggle.hidden = false

  const onScroll = (): void => { bar.classList.toggle('is-scrolled', window.scrollY > 12) }
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })

  const setOpen = (open: boolean): void => {
    toggle.setAttribute('aria-expanded', String(open))
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu')
    document.documentElement.classList.toggle('fls-menu-open', open)
    if (open) {
      menu.hidden = false
      requestAnimationFrame(() => menu.classList.add('is-open'))
      menu.querySelector<HTMLElement>('a')?.focus({ preventScroll: true })
    } else {
      menu.classList.remove('is-open')
      window.setTimeout(() => { if (!menu.classList.contains('is-open')) menu.hidden = true }, 300)
    }
  }

  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'))
  menu.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('a')) setOpen(false) })
  document.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setOpen(false); toggle.focus() }
  })
  window.matchMedia('(min-width: 961px)').addEventListener('change', (mq) => { if (mq.matches) setOpen(false) })
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setupNav)
else setupNav()

function navigate(page: string): void {
  collapseRail()

  document.querySelectorAll<HTMLElement>('.page').forEach(p => {
    p.classList.remove('active')
    p.style.display = 'none'
  })

  const el = document.getElementById('page-' + page)
  if (el) {
    el.classList.add('active')
    el.style.display = page === 'home' ? 'flex' : 'block'
    currentPage = page
  }

  const isHome = page === 'home'

  document.getElementById('top-nav')?.classList.toggle('hidden', !isHome)

  document.getElementById('icon-rail')?.classList.toggle('visible', !isHome)
  document.getElementById('app')?.classList.toggle('rail-shifted', !isHome)

  ;['about', 'portfolio', 'services'].forEach(p => {
    document.getElementById('rail-' + p)?.classList.toggle('active', p === page)
  })

  document.getElementById('rail-home')?.classList.toggle('active', isHome)
  document.getElementById('top-home')?.classList.toggle('active', isHome)

  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function toggleSideNav(): void {
  // Legacy stub — retained for backward compatibility
}

function activatePrinciple(card: HTMLElement): void {
  if (card.classList.contains('active')) return
  document.querySelectorAll<HTMLElement>('.ps-card').forEach(c => c.classList.remove('active'))
  card.classList.add('active')
}

function goHome(): void {
  navigate('home')
}

function selectTier(el: HTMLElement): void {
  document.querySelectorAll<HTMLElement>('.tier-option').forEach(t => t.classList.remove('selected'))
  el.classList.add('selected')
}

function submitForm(): void {
  const wrap = document.getElementById('contact-form-wrap') as HTMLElement | null
  const success = document.getElementById('form-success') as HTMLElement | null
  if (wrap) wrap.style.display = 'none'
  if (success) success.classList.add('show')
}

function staggerReveal(pageId: string): void {
  const page = document.getElementById(pageId)
  if (!page) return
  const selector =
    '.portfolio-card, .tier-card, .value-card, .phase-item, .tech-item, .project-info-block'
  const items = page.querySelectorAll<HTMLElement>(selector)
  items.forEach((item, i) => {
    item.style.opacity = '0'
    item.style.transform = 'translateY(20px)'
    item.style.transition = 'opacity 0.5s ease, transform 0.5s ease'
    item.style.transitionDelay = `${i * 0.07}s`
    setTimeout(() => {
      item.style.opacity = '1'
      item.style.transform = 'translateY(0)'
    }, 50)
  })
}

const _nav = navigate
const navigateWithStagger = (page: string): void => {
  _nav(page)
  setTimeout(() => staggerReveal('page-' + page), 80)
}

document.addEventListener('keydown', (e: KeyboardEvent) => {
  if (e.key === 'Escape' && currentPage !== 'home') goHome()
})

const FORM_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbyH5CsJaxr4fUrdUXUgI3hWtbxoRO-JcQ56FP4gk3REnSxnFwi360yNodWTuC7ecJarVg/exec'

function showSuccessMessage(container: HTMLElement): void {
  const success = document.createElement('div')
  success.className = 'form-success show'
  success.innerHTML = `
    <div class="form-success-icon">✦</div>
    <div class="form-success-title">Message received.</div>
    <div class="form-success-body">Thanks for reaching out. A real person will reply within 1–2 business days.</div>
  `
  container.appendChild(success)
}

document.addEventListener('DOMContentLoaded', () => {
  const form = (
    document.getElementById('project-form') ?? document.getElementById('contact-form')
  ) as HTMLFormElement | null
  if (!form) return

  form.addEventListener('submit', (e: Event) => {
    e.preventDefault()

    const nameField = form.querySelector<HTMLInputElement>('#field-name')
    const emailField = form.querySelector<HTMLInputElement>('#field-email')
    const legalCheck = form.querySelector<HTMLInputElement>('#legal-acknowledge')
    let valid = true

    for (const field of [nameField, emailField]) {
      if (!field) continue
      if (!field.value.trim()) {
        field.style.borderColor = 'rgba(255,80,80,0.6)'
        valid = false
      } else {
        field.style.borderColor = ''
      }
    }

    if (legalCheck && !legalCheck.checked) {
      if (legalCheck.parentElement) legalCheck.parentElement.style.color = '#ff5050'
      valid = false
    } else if (legalCheck?.parentElement) {
      legalCheck.parentElement.style.color = ''
    }

    if (!valid) {
      alert('Please fill in all required fields and acknowledge the legal notice.')
      return
    }

    const btn = form.querySelector<HTMLButtonElement>('button[type="submit"]')
    if (!btn) return
    const originalText = btn.innerText
    btn.innerText = 'Sending...'
    btn.disabled = true

    // Multi-select fields (e.g. services) send one entry per checked box; join them
    // so the Apps Script, which reads e.parameter, receives every selection.
    const data = new FormData(form)
    for (const key of new Set(data.keys())) {
      const values = data.getAll(key)
      if (values.length > 1) data.set(key, values.join(', '))
    }

    fetch(FORM_SCRIPT_URL, { method: 'POST', body: data })
      .then(() => {
        form.style.display = 'none'
        if (form.parentElement) showSuccessMessage(form.parentElement)
      })
      .catch((error: Error) => {
        console.error('Submission error:', error.message)
        btn.innerText = originalText
        btn.disabled = false
        alert('Submission failed. Please check your connection and try again.')
      })
  })

  form.querySelectorAll<HTMLInputElement>('.field-input, .field-textarea').forEach(field => {
    field.addEventListener('input', function (this: HTMLInputElement) {
      this.style.borderColor = ''
    })
  })
})

// Expose to global scope for inline HTML event handlers
window.navigate = navigateWithStagger
window.goHome = goHome
window.togglePhase = togglePhase
window.toggleRail = toggleRail
window.collapseRail = collapseRail
window.activatePrinciple = activatePrinciple
window.selectTier = selectTier
window.submitForm = submitForm
window.toggleSideNav = toggleSideNav

export {}
