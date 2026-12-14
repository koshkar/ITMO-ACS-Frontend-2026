<script>
import { mapActions, mapState } from 'pinia'
import { useNotesStore } from '@/stores/notes'
import BaseLayout from '@/layouts/BaseLayout.vue'
import NoteCard from '@/components/NoteCard.vue'
import NoteForm from '@/components/NoteForm.vue'

export default {
  components: { BaseLayout, NoteCard, NoteForm },
  props: { favoritesOnly: Boolean },

  data() {
    return { loading: true, error: false }
  },

  computed: {
    ...mapState(useNotesStore, ['notes', 'favorites']),
    visibleNotes() {
      if (!this.favoritesOnly) return this.notes
      return this.notes.filter(note => this.favorites.includes(note.id))
    },
  },

  mounted() {
    this.refresh()
  },

  methods: {
    ...mapActions(useNotesStore, ['loadNotes', 'toggleFavorite']),
    async refresh() {
      this.loading = true
      this.error = false
      try {
        await this.loadNotes()
      } catch {
        this.error = true
      } finally {
        this.loading = false
      }
    },
  },
}
</script>

<template>
  <BaseLayout>
    <div class="workspace" :class="{ favorites: favoritesOnly }">
      <NoteForm v-if="!loading && !error" v-show="!favoritesOnly" />
      <section id="notes" aria-labelledby="list-title" tabindex="-1">
        <h2 id="list-title">
          {{ favoritesOnly ? 'Избранное' : 'Мои заметки' }}
          <sup>{{ visibleNotes.length }}</sup>
        </h2>
        <p v-if="loading" role="status">Загружаю заметки…</p>
        <p v-if="error" role="alert">
          Не удалось обновить записи.
          <button type="button" class="retry" @click="refresh">Повторить</button>
        </p>
        <p v-if="!loading && !error && !visibleNotes.length">
          {{ favoritesOnly ? 'Нажмите на сердце рядом с заметкой, чтобы добавить её в избранное.'
                           : 'Добавьте заметку о первом просмотре.' }}
        </p>
        <NoteCard v-for="note in visibleNotes" :key="note.id"
                  :flat="note.flat" :name="note.name" :text="note.text"
                  :favorite="favorites.includes(note.id)" @toggle="toggleFavorite(note.id)" />
      </section>
    </div>
  </BaseLayout>
</template>
