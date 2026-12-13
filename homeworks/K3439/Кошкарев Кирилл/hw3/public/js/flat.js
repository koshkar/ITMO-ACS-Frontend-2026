loadPage(async () => {
  const id = params.get('id')
  const property = document.querySelector('#property')
  let flat
  try {
    if (/^[a-z-]+$/.test(id || '')) flat = await api('flats/' + id)
  } catch (error) {
    if (error.status !== 404) throw error
  }
  if (!flat) {
    property.innerHTML = '<h1 class="page-title">Объявление не найдено</h1>'
    return
  }
  await loadFavorites()
  document.title = flat.address + ' — Жилфонд'
  property.innerHTML = `
    <div class="col-lg-7">
      <div class="gallery">
        <button class="zoom" aria-haspopup="dialog" aria-label="Увеличить фотографию" aria-describedby="photo">
          <img id="photo" class="interior" src="images/${flat.id}.webp" alt="${flat.alt}">
          ${icon('arrows-fullscreen')}
        </button>
        ${favoriteButton(flat)}
      </div>
      ${flat.secondPhoto ? `
        <div class="d-flex align-items-center gap-3 mt-2">
          <button class="step" aria-label="Предыдущая фотография">${icon('chevron-left')}</button>
          <span id="position" aria-live="polite" aria-atomic="true">Фото 1 из 2</span>
          <button class="step" aria-label="Следующая фотография">${icon('chevron-right')}</button>
        </div>` : ''}
    </div>
    <article class="col-lg-5">
      <h1 class="property-title">${flat.address}</h1>
      <p class="station">${icon('train-front')} ${flat.metro} · ${flat.minutes} мин ${flat.type === 'Дом' ? 'на автобусе' : 'пешком'}</p>
      <p class="py-3 my-4 ruled">${flat.type} · ${flat.area} м² · ${flat.type === 'Дом' ? flat.floor : 'Этаж ' + flat.floor}</p>
      <h2 class="fw-bold">${price(flat.price)}/мес.</h2>
      <p>Залог ${price(flat.price)} · Без комиссии</p>
      <a class="primary w-100" href="messages.html?id=${flat.id}">Написать владельцу ${icon('chat-dots')}</a>
      <h2 class="section-title">О жилье</h2>
      <p>${flat.description}</p>
      <h2 class="section-title">Условия аренды</h2>
      <p>${flat.terms} Коммунальные услуги оплачиваются отдельно.</p>
    </article>`

  const photo = document.querySelector('.interior')
  const dialog = document.querySelector('dialog')
  document.querySelector('.zoom').onclick = () => {
    const enlarged = dialog.querySelector('.enlarged')
    enlarged.src = photo.src
    enlarged.alt = photo.alt
    dialog.showModal()
  }
  dialog.onclick = event => {
    if (event.target !== dialog.querySelector('.enlarged')) dialog.close()
  }
  let second = false
  for (const step of document.querySelectorAll('.step')) {
    step.onclick = () => {
      second = !second
      photo.src = 'images/' + flat.id + (second ? '-2' : '') + '.webp'
      photo.alt = second ? flat.secondPhoto : flat.alt
      document.querySelector('#position').textContent = second ? 'Фото 2 из 2' : 'Фото 1 из 2'
    }
  }
})
