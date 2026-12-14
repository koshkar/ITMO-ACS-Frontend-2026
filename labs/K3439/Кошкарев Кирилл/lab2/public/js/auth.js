const form = document.querySelector('#account-form')
const error = document.querySelector('.error')
const demo = document.querySelector('#demo')
document.querySelector('#switch').search = location.search

async function signIn(route, data) {
  const submit = form.querySelector('button')
  submit.disabled = demo.disabled = true
  error.hidden = true
  try {
    const {accessToken} = await api(route, 'POST', data)
    sessionStorage.setItem('accessToken', accessToken)
    for (const flatId of guestFavorites()) {
      await api('favorites', 'POST', {flatId})
    }
    localStorage.removeItem('guestFavorites')
    location.replace(nextPage())
  } catch (reason) {
    error.hidden = false
    error.textContent = reason.message
  } finally {
    submit.disabled = demo.disabled = false
  }
}

demo.onclick = () => signIn('login', {email: 'demo@example.test', password: 'demo-flat'})

form.onsubmit = event => {
  event.preventDefault()
  const {email, password, firstName} = form.elements
  const data = {email: email.value.trim(), password: password.value}
  if (firstName) data.name = firstName.value.trim()
  signIn(firstName ? 'register' : 'login', data)
}
