if (!user) {
  location.replace(loginLink('profile.html'))
} else {
  const demo = user === 'demo'
  const name = demo ? 'Алексей · Демо-профиль' :
    JSON.parse(localStorage.getItem('account:' + user)).name + ' · ' + user
  document.querySelector('#identity').textContent = name
  document.querySelector('#leave').onclick = () => {
    sessionStorage.removeItem('user')
    location.replace('index.html')
  }

  const rentals = demo ? [
    {id: 'bolshoy', dates: '01.09.2026 — 31.08.2027', active: true},
    {id: 'mansarda', dates: '01.02.2026 — 31.08.2026', active: false},
    {id: 'room', dates: '01.09.2025 — 31.01.2026', active: false}
  ] : []

  function rentalRow(rental) {
    const flat = getFlat(rental.id)
    return `<article class="rental">
      <a href="flat.html?id=${flat.id}"><img src="images/${flat.id}.webp" alt="${flat.alt}"></a>
      <div>
        <h3><a href="flat.html?id=${flat.id}">${flat.address}</a></h3>
        <p>${price(flat.price)}/мес. · ${rental.dates}</p>
        <a class="plain" href="messages.html?id=${flat.id}">Переписка с владельцем</a>
      </div>
    </article>`
  }

  document.querySelector('#active').innerHTML = rentals.filter(item => item.active).map(rentalRow).join('') ||
    '<p>Пока нет арендованного жилья. <a class="plain" href="index.html">Перейти к поиску</a></p>'
  document.querySelector('#past').innerHTML = rentals.filter(item => !item.active).map(rentalRow).join('') ||
    '<p>Здесь появятся завершённые сделки.</p>'
}
