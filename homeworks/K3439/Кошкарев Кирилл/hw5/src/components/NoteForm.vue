<script>
import { mapActions } from 'pinia'
import { useNotesStore } from '@/stores/notes'
import { flats } from '@/flats'

export default {

  data() {
    return {
      flats,
      form: { flat: '', name: '', text: '' },
      saving: false,
      error: '',
      saved: false,
    }
  },

  methods: {
    ...mapActions(useNotesStore, ['createNote']),

    async submit() {
      if (this.saving) return
      const { flat, name, text } = this.form
      if (!flat || !name.trim() || !text.trim()) {
        this.error = 'Выберите квартиру и заполните оба поля.'
        return
      }

      this.error = ''
      this.saving = true
      try {
        await this.createNote({ flat, name: name.trim(), text: text.trim() })
        this.form = { flat: '', name: '', text: '' }
        this.saved = true
      } catch {
        this.error = 'Не удалось сохранить заметку. Попробуйте ещё раз.'
      } finally {
        this.saving = false
      }
    },
  },
}
</script>

<template>
  <form aria-labelledby="form-title" @submit.prevent="submit" @input="saved = false; error = ''">
    <h2 id="form-title">Новая заметка</h2>
    <fieldset :disabled="saving">
      <label for="flat">Квартира</label>
      <select id="flat" v-model="form.flat" class="form-select" required>
        <option value="" disabled>Выберите адрес</option>
        <option v-for="(address, id) in flats" :key="id" :value="id">{{ address }}</option>
      </select>
      <label for="name">Заголовок</label>
      <input id="name" v-model="form.name" class="form-control" required maxlength="80"
             placeholder="Что запомнилось?">
      <label for="text">Впечатления</label>
      <textarea id="text" v-model="form.text" class="form-control" required rows="4"
                maxlength="1000" placeholder="Что понравилось, о чём спросить хозяина…" />
      <button class="btn w-100" type="submit">
        <span aria-hidden="true">＋</span> {{ saving ? 'Сохраняю…' : 'Добавить заметку' }}
      </button>
    </fieldset>
    <p v-if="error" role="alert">{{ error }}</p>
    <p v-if="saved" role="status">Заметка сохранена</p>
  </form>
</template>
