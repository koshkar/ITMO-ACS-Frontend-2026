if (!user) {
  const flat = getFlat(params.get('id'))
  location.replace(loginLink('messages.html' + (flat ? '?id=' + flat.id : '')))
} else {
  const key = 'chats:' + user
  const examples = {
    bolshoy: [
      {text: 'Илья, куда передавать показания счётчиков?', mine: true},
      {text: 'Можно присылать фото сюда до 25-го числа.'}
    ],
    mansarda: [{text: 'Спасибо, ключи получил. Залог вернул на карту.'}],
    room: [{text: 'Жду вас в субботу в полдень, чтобы принять комнату.'}]
  }
  const chats = JSON.parse(localStorage.getItem(key)) || (user === 'demo' ? examples : {})
  const flat = getFlat(params.get('id')) || getFlat(Object.keys(chats)[0])
  const sidebar = document.querySelector('#chats')

  if (!flat) {
    sidebar.innerHTML = '<p>Здесь пока нет диалогов.</p><a class="primary" href="index.html">Выбрать жильё</a>'
  } else {
    chats[flat.id] ??= []
    for (const id of Object.keys(chats)) {
      const item = getFlat(id)
      const link = document.createElement('a')
      link.href = 'messages.html?id=' + id
      if (id === flat.id) link.setAttribute('aria-current', 'page')
      link.innerHTML = `<img src="images/${id}.webp" alt=""><span><b>${item.owner}</b><br>${item.address}</span>`
      sidebar.append(link)
    }

    document.querySelector('#conversation').hidden = false
    const title = document.querySelector('#chat-title')
    title.href = 'flat.html?id=' + flat.id
    title.textContent = flat.owner + ' · ' + flat.address
    const log = document.querySelector('#history')

    function appendMessage(message) {
      const paragraph = document.createElement('p')
      if (message.mine) paragraph.className = 'mine'
      paragraph.textContent = message.text
      log.append(paragraph)
      log.scrollTop = log.scrollHeight
    }

    chats[flat.id].forEach(appendMessage)
    const compose = document.querySelector('#compose')
    compose.onsubmit = event => {
      event.preventDefault()
      const input = compose.elements.message
      const text = input.value.trim()
      if (!text) return
      const message = {text, mine: true}
      chats[flat.id].push(message)
      localStorage.setItem(key, JSON.stringify(chats))
      appendMessage(message)
      compose.reset()
      input.focus()
    }
  }
}
