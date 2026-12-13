const results = document.querySelector('#results')
const form = document.querySelector('.filters')

const plural = new Intl.PluralRules('ru')
function listingUnit(count) {
  const noun = {one: 'объявление', few: 'объявления', many: 'объявлений'}
  return noun[plural.select(count)]
}

function showFavorites(flats) {
  const saved = flats.filter(flat => favorites.has(flat.id))
  results.innerHTML = saved.map(card).join('') || `
    <div class="empty">
      <p>Нажмите на сердце у понравившейся квартиры, чтобы сохранить её здесь.</p>
      <a class="primary" href="index.html">К объявлениям ${icon('arrow-right')}</a>
    </div>`
}

loadPage(async () => {
  const [flats] = await Promise.all([api('flats'), loadFavorites()])
  if (form) initCatalog(flats)
  else {
    showFavorites(flats)
    document.addEventListener('favoriteschange', () => {
      const buttons = [...results.querySelectorAll('.save')]
      const index = buttons.indexOf(document.activeElement)
      showFavorites(flats)
      const remaining = results.querySelectorAll('.save')
      const next = remaining[index] || remaining[remaining.length - 1] || results.querySelector('a')
      next.focus()
    })
  }
})

function initCatalog(flats) {
  const {place, type, min, max} = form.elements
  const sort = document.querySelector('#sort')
  const reset = document.querySelector('#reset')
  const budget = document.querySelector('.budget')
  const layouts = document.querySelectorAll('[data-layout]')
  let layout = params.get('view') === 'list' ? 'list' : 'grid'
  let selected = []

  function addOptions(parent, key) {
    const values = new Set(flats.map(flat => flat[key]))
    for (const value of [...values].sort()) parent.append(new Option(value, value))
  }

  for (const [key, title] of [['district', 'Районы'], ['metro', 'Метро']]) {
    const group = document.createElement('optgroup')
    group.label = title
    addOptions(group, key)
    place.append(group)
  }
  addOptions(type, 'type')

  function filter() {
    return flats.filter(flat =>
      (!place.value || [flat.district, flat.metro].includes(place.value)) &&
      (!type.value || type.value === flat.type) &&
      (!min.value || flat.price >= Number(min.value)) &&
      (!max.value || flat.price <= Number(max.value))
    )
  }

  function preview() {
    max.setCustomValidity(max.value && Number(max.value) < Number(min.value)
      ? 'Верхняя граница должна быть не меньше нижней.' : '')
    const from = min.value ? price(Number(min.value)) : ''
    const to = max.value ? price(Number(max.value)) : ''
    let label = 'Цена в месяц'
    if (from && to) label = from + ' – ' + to
    else if (from) label = 'От ' + from
    else if (to) label = 'До ' + to
    budget.querySelector('span').textContent = label
    const count = filter().length
    document.querySelector('#matches').textContent = count
    document.querySelector('#matches-unit').textContent = ' ' + listingUnit(count)
  }

  function render() {
    const sorted = [...selected]
    if (sort.value === 'cheap') sorted.sort((a, b) => a.price - b.price)
    if (sort.value === 'expensive') sorted.sort((a, b) => b.price - a.price)
    if (sort.value === 'area') sorted.sort((a, b) => b.area - a.area)

    const count = sorted.length
    document.querySelector('#count').textContent = count + ' ' + listingUnit(count)
    reset.hidden = !['type', 'place', 'min', 'max'].some(key => params.has(key))
    results.classList.toggle('list', layout === 'list')
    for (const button of layouts) {
      button.setAttribute('aria-pressed', button.dataset.layout === layout)
    }
    results.innerHTML = sorted.map(card).join('') || `
      <div class="empty">
        <h3>Ничего не нашлось</h3>
        <p>Попробуйте выбрать другой район или расширить диапазон цен.</p>
      </div>`
    params.set('sort', sort.value)
    if (!sort.value) params.delete('sort')
    if (layout === 'list') params.set('view', layout)
    else params.delete('view')
    const url = new URL(location.href)
    url.search = params.toString()
    history.replaceState(null, '', url)
  }

  function applyFilters() {
    budget.open = false
    for (const [key, value] of new FormData(form)) {
      if (value) params.set(key, value)
      else params.delete(key)
    }
    selected = filter()
    render()
  }

  for (const field of [place, type, min, max]) field.value = params.get(field.name) || ''
  sort.value = params.get('sort') || ''
  form.addEventListener('input', preview)
  form.addEventListener('invalid', () => { budget.open = true }, true)
  form.addEventListener('submit', event => {
    event.preventDefault()
    applyFilters()
    document.querySelector('#count').focus()
  })
  document.querySelector('#clear-price').onclick = () => {
    min.value = max.value = ''
    preview()
  }
  document.querySelector('#done').onclick = () => {
    if (!form.reportValidity()) return
    budget.open = false
    budget.querySelector('summary').focus()
  }
  reset.onclick = () => {
    form.reset()
    preview()
    applyFilters()
    place.focus()
  }
  sort.onchange = render
  for (const button of layouts) {
    button.onclick = () => {
      layout = button.dataset.layout
      render()
    }
  }
  preview()
  applyFilters()
}
