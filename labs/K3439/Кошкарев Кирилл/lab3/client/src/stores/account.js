import { defineStore } from 'pinia'
import { api } from '../api'

function guestIds() {
  return JSON.parse(localStorage.getItem('guestFavorites') || '[]')
}

export const useAccount = defineStore('account', {
  state: () => ({
    signedIn: Boolean(sessionStorage.getItem('accessToken')),
    ids: guestIds(),
    syncing: false,
    warning: '',
  }),
  actions: {
    async syncFavorites() {
      if (!this.signedIn) {
        this.ids = guestIds()
        return
      }
      const token = sessionStorage.getItem('accessToken')
      this.syncing = true
      try {
        for (const id of guestIds()) await api.save(id)
        const favorites = await api.favorites()
        if (token !== sessionStorage.getItem('accessToken')) return
        this.ids = favorites.map(item => item.flatId)
        localStorage.removeItem('guestFavorites')
        this.warning = ''
      } catch {
        if (token === sessionStorage.getItem('accessToken')) {
          this.warning = 'Не удалось загрузить избранное.'
        }
      } finally {
        if (token === sessionStorage.getItem('accessToken')) this.syncing = false
      }
    },

    async signIn(credentials, register = false) {
      const result = register ? await api.register(credentials) : await api.login(credentials)
      sessionStorage.setItem('accessToken', result.accessToken)
      this.signedIn = true
      await this.syncFavorites()
      return this.signedIn
    },

    logout() {
      sessionStorage.removeItem('accessToken')
      this.signedIn = false
      this.syncing = false
      this.ids = guestIds()
      this.warning = ''
    },

    async toggle(id) {
      if (this.syncing || this.warning) return
      const saved = this.ids.includes(id)
      if (this.signedIn) {
        const token = sessionStorage.getItem('accessToken')
        if (saved) await api.remove(id)
        else await api.save(id)
        if (token !== sessionStorage.getItem('accessToken')) return
      }
      if (saved) this.ids = this.ids.filter(item => item !== id)
      else this.ids.push(id)
      if (!this.signedIn) localStorage.setItem('guestFavorites', JSON.stringify(this.ids))
    },
  },
})
