const isLoggedIn = Boolean(sessionStorage.getItem('accessToken'))

const errors = {
  'Email already exists': 'Эта почта уже зарегистрирована. Войдите в аккаунт.',
  'Email format is invalid': 'Проверьте адрес электронной почты.',
  'Cannot find user': 'Неверная почта или пароль.',
  'Incorrect password': 'Неверная почта или пароль.',
  'Email and password are required': 'Введите почту и пароль.'
}

async function api(path, method = 'GET', body) {
  const headers = {}
  const token = sessionStorage.getItem('accessToken')
  if (token) headers.Authorization = 'Bearer ' + token
  if (body) headers['Content-Type'] = 'application/json'

  let response
  try {
    response = await fetch('/api/' + path, {method, headers, body: JSON.stringify(body)})
  } catch {
    throw new Error('Нет связи с сервером. Проверьте подключение и повторите попытку.')
  }

  if (response.status === 401) {
    sessionStorage.removeItem('accessToken')
    const page = location.pathname.split('/').pop() || 'index.html'
    location.replace(loginLink(page + location.search))
    throw new Error('Сессия истекла. Войдите снова.')
  }
  if (response.status === 204) return
  const data = await response.json().catch(() => null)
  if (!response.ok) {
    const message = errors[data] || 'Не удалось выполнить запрос. Попробуйте ещё раз.'
    const error = new Error(message)
    error.status = response.status
    throw error
  }
  return data
}

function showError(error) {
  let alert = document.querySelector('#api-error')
  if (!alert) {
    alert = document.createElement('p')
    alert.id = 'api-error'
    alert.setAttribute('role', 'alert')
    alert.className = 'alert alert-danger rounded-0 mt-2'
    document.querySelector('main').prepend(alert)
  }
  alert.textContent = error.message
  alert.scrollIntoView({block: 'nearest'})
}

async function loadPage(render) {
  const main = document.querySelector('main')
  const loading = document.createElement('p')
  loading.className = 'my-4'
  loading.setAttribute('role', 'status')
  loading.textContent = 'Загрузка…'
  main.before(loading)
  main.setAttribute('aria-busy', 'true')
  main.inert = true
  try {
    await render()
  } catch (error) {
    main.replaceChildren()
    showError(error)
    const retry = document.createElement('button')
    retry.className = 'primary'
    retry.textContent = 'Повторить'
    retry.onclick = () => location.reload()
    main.append(retry)
  } finally {
    main.inert = false
    main.removeAttribute('aria-busy')
    loading.remove()
  }
}
