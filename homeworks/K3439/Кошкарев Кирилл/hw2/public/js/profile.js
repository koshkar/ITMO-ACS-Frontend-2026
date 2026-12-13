if (!isLoggedIn) {
  location.replace(loginLink('profile.html'))
} else {
  loadPage(showProfile)
}

async function showProfile() {
  const [user, flats, rentals] = await Promise.all([api('me'), api('flats'), api('rentals')])
  document.querySelector('#identity').textContent = user.name + ' · ' + user.email
  document.querySelector('#leave').onclick = () => {
    sessionStorage.removeItem('accessToken')
    location.replace('index.html')
  }

  function rentalRow(rental) {
    const flat = flats.find(item => item.id === rental.flatId)
    return `<article class="rental">
      <a href="flat.html?id=${flat.id}" aria-label="Открыть объявление — ${flat.address}"><img src="images/${flat.id}.webp" alt="${flat.alt}"></a>
      <div>
        <h3><a href="flat.html?id=${flat.id}">${flat.address}</a></h3>
        <p>${price(flat.price)}/мес. · ${rental.dates}</p>
        <a class="plain" href="messages.html?id=${flat.id}">Переписка с владельцем<span class="visually-hidden"> — ${flat.address}</span></a>
      </div>
    </article>`
  }

  document.querySelector('#active').innerHTML = rentals.filter(item => item.active).map(rentalRow).join('') ||
    '<p>Пока нет арендованного жилья. <a class="plain" href="index.html">Перейти к поиску</a></p>'
  document.querySelector('#past').innerHTML = rentals.filter(item => !item.active).map(rentalRow).join('') ||
    '<p>Здесь появятся завершённые сделки.</p>'
}
