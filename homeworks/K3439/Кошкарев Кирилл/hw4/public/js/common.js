const params = new URLSearchParams(location.search)
const favorites = new Set()

function price(amount) {
  return amount.toLocaleString('ru-RU') + ' ₽'
}

function guestFavorites() {
  return JSON.parse(localStorage.getItem('guestFavorites') || '[]')
}

async function loadFavorites() {
  const ids = isLoggedIn ? (await api('favorites')).map(item => item.flatId) : guestFavorites()
  for (const id of ids) favorites.add(id)
}

function icon(name) {
  return `<svg class="icon" aria-hidden="true" focusable="false"><use href="icons/sprite.svg#${name}"></use></svg>`
}

function loginLink(target) {
  return 'login.html?next=' + encodeURIComponent(target)
}

function nextPage() {
  const target = params.get('next')
  if (/^(messages|profile|flat|favorites|index)\.html(\?[^#]*)?$/.test(target)) {
    return target
  }
  return 'profile.html'
}

const header = document.querySelector('.masthead')
header.innerHTML = `
  <a href="index.html"><img src="images/logo.webp" class="logo" alt="Жилфонд — главная"></a>
  <details class="city">
    <summary>Санкт-Петербург ${icon('chevron-down')}</summary>
    <div class="paper-panel">Пока работаем только в Санкт-Петербурге.</div>
  </details>
  <nav aria-label="Основное меню">
    <a href="favorites.html" aria-label="Избранное">${icon('heart')}<span>Избранное</span></a>
    <a href="messages.html" aria-label="Сообщения">${icon('chat-dots')}<span>Сообщения</span></a>
    <a href="${isLoggedIn ? 'profile' : 'login'}.html" aria-label="${isLoggedIn ? 'Кабинет' : 'Войти'}">
      ${icon('person')}<span>${isLoggedIn ? 'Кабинет' : 'Войти'}</span>
    </a>
  </nav>
  <details class="theme">
    <summary aria-label="Тема оформления" title="Тема оформления"></summary>
    <fieldset class="paper-panel">
      <legend>Тема оформления</legend>
      <label><input type="radio" name="theme" value="system"> Как в системе</label>
      <label><input type="radio" name="theme" value="light"> Светлая</label>
      <label><input type="radio" name="theme" value="dark"> Тёмная</label>
    </fieldset>
  </details>`

const themeMenu = header.querySelector('.theme')
themeMenu.addEventListener('change', event => {
  const value = event.target.value
  if (value === 'system') localStorage.removeItem('theme')
  else localStorage.setItem('theme', value)
  applyTheme()
})
applyTheme()

for (const link of header.querySelectorAll('nav a')) {
  if (link.pathname === location.pathname) link.setAttribute('aria-current', 'page')
}

function closePanels(event) {
  for (const item of document.querySelectorAll('details[open]')) {
    if (!item.contains(event.target)) item.open = false
  }
}

document.addEventListener('focusin', closePanels)
document.addEventListener('click', closePanels)

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    document.querySelectorAll('details[open]').forEach(item => {
      item.open = false
      item.querySelector('summary').focus()
    })
  }
})

function favoriteButton(flat) {
  return `<button type="button" class="save" data-flat="${flat.id}"
    aria-label="В избранное — ${flat.address}" aria-pressed="${favorites.has(flat.id)}">
    ${icon('heart')}${icon('heart-fill')}
  </button>`
}

document.addEventListener('click', async event => {
  const button = event.target.closest('.save')
  if (!button || button.hasAttribute('aria-disabled')) return
  const flatId = button.dataset.flat
  const saved = favorites.has(flatId)
  button.setAttribute('aria-disabled', 'true')
  try {
    if (isLoggedIn) {
      if (saved) await api('favorites/' + flatId, 'DELETE')
      else await api('favorites', 'POST', {flatId})
    }
    if (saved) favorites.delete(flatId)
    else favorites.add(flatId)
    if (!isLoggedIn) localStorage.setItem('guestFavorites', JSON.stringify([...favorites]))
    button.setAttribute('aria-pressed', !saved)
    document.querySelector('#api-error')?.remove()
    document.dispatchEvent(new Event('favoriteschange'))
  } catch (error) {
    showError(error)
  } finally {
    button.removeAttribute('aria-disabled')
  }
})

function card(flat) {
  const heading = document.querySelector('#count') ? 'h3' : 'h2'
  return `<article class="listing">
    <a class="listing-link" href="flat.html?id=${flat.id}">
      <div class="photo">
        <img src="images/${flat.id}.webp" width="1260" height="840" alt="${flat.alt}" loading="lazy">
      </div>
      <div class="listing-info">
        <div class="facts">
          <strong>${price(flat.price)}/мес.</strong>
          <span>${flat.type} · ${flat.area} м²</span>
        </div>
        <${heading}>${flat.address}</${heading}>
        <p class="station">${icon('train-front')} ${flat.metro}</p>
      </div>
    </a>
    ${favoriteButton(flat)}
  </article>`
}

function backLink() {
  const back = document.querySelector('.back')
  if (!back || !document.referrer) return
  const source = new URL(document.referrer)
  if (source.origin === location.origin && /\/(index.html|favorites.html)?$/.test(source.pathname)) {
    back.href = source.href
    back.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return
      event.preventDefault()
      history.back()
    })
  }
}
backLink()

window.addEventListener('pageshow', event => {
  if (event.persisted) location.reload()
})
