import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import http from './api'
import { useAccount } from './stores/account'
import AppIcon from './components/AppIcon.vue'
import 'bootstrap/dist/css/bootstrap.min.css'
import './style.css'

const app = createApp(App)
app.use(createPinia())
app.component('AppIcon', AppIcon)
const account = useAccount()

http.interceptors.response.use(undefined, error => {
  if (error.status === 401 && account.signedIn &&
      error.token === 'Bearer ' + sessionStorage.getItem('accessToken')) {
    account.logout()
    router.replace({ name: 'login', query: { next: router.currentRoute.value.fullPath } })
  }
  throw error
})

app.use(router)
account.syncFavorites().catch(() => {
  account.warning = 'Не удалось загрузить избранное.'
})
app.mount('#app')
