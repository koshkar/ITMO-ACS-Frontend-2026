import axios from 'axios'

const http = axios.create({ baseURL: '/api', timeout: 10000 })

http.interceptors.request.use(config => {
  const token = sessionStorage.getItem('accessToken')
  if (token) config.headers.Authorization = 'Bearer ' + token
  return config
})

const errors = {
  'Email already exists': 'Эта почта уже зарегистрирована. Войдите в аккаунт.',
  'Email format is invalid': 'Проверьте адрес электронной почты.',
  'Cannot find user': 'Неверная почта или пароль.',
  'Incorrect password': 'Неверная почта или пароль.',
}

http.interceptors.response.use(response => response.data, error => {
  const { status, data } = error.response || {}
  let message = errors[data] || 'Не удалось выполнить запрос. Попробуйте ещё раз.'
  if (!status) message = 'Нет связи с сервером. Проверьте подключение.'
  if (status === 404) message = 'Объявление не найдено.'
  if (status === 401) message = 'Сессия истекла. Войдите снова.'
  throw Object.assign(new Error(message), { status, token: error.config?.headers.Authorization })
})

export const api = {
  flats: () => http.get('/flats'),
  flat: id => http.get('/flats/' + encodeURIComponent(id)),
  login: data => http.post('/login', data),
  register: data => http.post('/register', data),
  profile: () => http.get('/me'),
  rentals: () => http.get('/rentals'),
  messages: () => http.get('/messages'),
  send: (flatId, text) => http.post('/messages', { flatId, text }),
  favorites: () => http.get('/favorites'),
  save: flatId => http.post('/favorites', { flatId }),
  remove: flatId => http.delete('/favorites/' + flatId),
}

export default http
