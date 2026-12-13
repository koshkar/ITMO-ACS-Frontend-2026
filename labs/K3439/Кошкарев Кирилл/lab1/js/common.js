const params = new URLSearchParams(location.search)
const user = sessionStorage.getItem('user')
const favoritesKey = 'favorites:' + (user || 'guest')
const favorites = new Set(JSON.parse(localStorage.getItem(favoritesKey) || '[]'))

function icon(name) {
  return `<img class="icon" src="icons/${name}.svg" alt="">`
}

function loginLink(target) {
  return 'login.html?next=' + encodeURIComponent(target)
}

function nextPage() {
  const target = params.get('next')
  if (/^(messages|profile|flat|favorites|index)\.html(\?[\w=&-]+)?$/.test(target)) {
    return target
  }
  return 'profile.html'
}

const header = document.querySelector('.masthead')
header.id = 'top'
header.innerHTML = `
  <a href="index.html"><img src="images/logo.webp" class="logo" alt="Жилфонд — главная"></a>
  <details class="city">
    <summary>Санкт-Петербург ${icon('chevron-down')}</summary>
    <div class="paper-panel">Пока работаем только в Санкт-Петербурге.</div>
  </details>
  <nav aria-label="Основное меню">
    <a href="favorites.html" aria-label="Избранное">${icon('heart')}<span>Избранное</span></a>
    <a href="messages.html" aria-label="Сообщения">${icon('chat-dots')}<span>Сообщения</span></a>
    <a href="${user ? 'profile' : 'login'}.html" aria-label="${user ? 'Кабинет' : 'Войти'}">
      ${icon('person')}<span>${user ? 'Кабинет' : 'Войти'}</span>
    </a>
  </nav>`

document.addEventListener('click', event => {
  document.querySelectorAll('details[open]').forEach(item => {
    if (!item.contains(event.target)) item.open = false
  })
})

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

document.addEventListener('click', event => {
  const button = event.target.closest('.save')
  if (!button) return
  const id = button.dataset.flat
  if (favorites.has(id)) favorites.delete(id)
  else favorites.add(id)
  localStorage.setItem(favoritesKey, JSON.stringify([...favorites]))
  button.setAttribute('aria-pressed', favorites.has(id))
  document.dispatchEvent(new Event('favoriteschange'))
})

function card(flat) {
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
        <h3>${flat.address}</h3>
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
