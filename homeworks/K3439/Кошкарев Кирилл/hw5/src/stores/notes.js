import { defineStore } from 'pinia'
import { notesApi } from '../api/index.js'

export const useNotesStore = defineStore('notes', {
  state: () => ({
    notes: [],
    favorites: [],
  }),

  actions: {
    async loadNotes() {
      const { data } = await notesApi.getAll()
      this.notes = data
      this.favorites = this.favorites.filter(id => data.some(note => note.id === id))
    },

    async createNote(note) {
      const { data } = await notesApi.createNote(note)
      this.notes.unshift(data)
    },

    toggleFavorite(id) {
      if (this.favorites.includes(id)) {
        this.favorites = this.favorites.filter(item => item !== id)
      } else {
        this.favorites.push(id)
      }
    },
  },
})
