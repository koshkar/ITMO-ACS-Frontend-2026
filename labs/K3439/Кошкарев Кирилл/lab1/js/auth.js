const form = document.querySelector('#account-form')
const error = document.querySelector('.error')
document.querySelector('#switch').search = location.search

function signIn(email) {
  const key = 'favorites:' + email
  const saved = JSON.parse(localStorage.getItem(key) || '[]')
  const guest = JSON.parse(localStorage.getItem('favorites:guest') || '[]')
  localStorage.setItem(key, JSON.stringify([...new Set([...saved, ...guest])]))
  localStorage.removeItem('favorites:guest')
  sessionStorage.setItem('user', email)
  location.replace(nextPage())
}

document.querySelector('#demo').onclick = () => signIn('demo')

async function passwordHash(password, salt) {
  const bytes = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', bytes.encode(password), 'PBKDF2', false, ['deriveBits'])
  const hash = await crypto.subtle.deriveBits({
    name: 'PBKDF2', salt: bytes.encode(salt), iterations: 600000, hash: 'SHA-256'
  }, key, 256)
  return btoa(String.fromCharCode(...new Uint8Array(hash)))
}

form.onsubmit = async event => {
  event.preventDefault()
  const {email, password, firstName} = form.elements
  const address = email.value.trim().toLowerCase()
  const key = 'account:' + address
  const account = JSON.parse(localStorage.getItem(key))
  const submit = form.querySelector('button')
  error.hidden = true
  submit.disabled = true
  try {
    if (firstName) {
      if (account) throw new Error('Эта почта уже зарегистрирована. Войдите в аккаунт.')
      const salt = crypto.randomUUID()
      const hash = await passwordHash(password.value, salt)
      localStorage.setItem(key, JSON.stringify({name: firstName.value.trim(), salt, hash}))
    } else if (!account || account.hash !== await passwordHash(password.value, account.salt)) {
      throw new Error('Неверная почта или пароль.')
    }
    signIn(address)
  } catch (reason) {
    error.hidden = false
    error.textContent = reason.message
  } finally {
    submit.disabled = false
  }
}
