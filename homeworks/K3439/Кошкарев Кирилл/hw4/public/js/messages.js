const requestedId = params.get('id')

if (!isLoggedIn) {
  const target = /^[a-z-]+$/.test(requestedId || '') ? '?id=' + requestedId : ''
  location.replace(loginLink('messages.html' + target))
} else {
  loadPage(showMessages)
}

async function showMessages() {
  const [flats, messages] = await Promise.all([api('flats'), api('messages')])
  const getFlat = id => flats.find(item => item.id === id)
  const chats = {}
  for (const message of messages) {
    chats[message.flatId] ??= []
    chats[message.flatId].push(message)
  }
  const flat = getFlat(requestedId) || getFlat(Object.keys(chats)[0])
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

    function updateScrollFocus() {
      if (log.scrollHeight > log.clientHeight) log.tabIndex = 0
      else log.removeAttribute('tabindex')
    }
    new ResizeObserver(updateScrollFocus).observe(log)

    function appendMessage(message) {
      const paragraph = document.createElement('p')
      if (message.mine) paragraph.className = 'mine'
      const author = document.createElement('span')
      author.className = 'visually-hidden'
      author.textContent = (message.mine ? 'Вы' : flat.owner) + ': '
      paragraph.append(author, message.text)
      log.append(paragraph)
      updateScrollFocus()
      log.scrollTop = log.scrollHeight
    }

    chats[flat.id].forEach(appendMessage)
    const compose = document.querySelector('#compose')
    compose.onsubmit = async event => {
      event.preventDefault()
      const input = compose.elements.message
      const text = input.value.trim()
      if (!text) return
      const send = compose.querySelector('button')
      send.disabled = input.disabled = true
      try {
        const message = await api('messages', 'POST', {flatId: flat.id, text})
        appendMessage(message)
        compose.reset()
        document.querySelector('#api-error')?.remove()
      } catch (error) {
        showError(error)
      } finally {
        send.disabled = input.disabled = false
        input.focus()
      }
    }
  }
}
