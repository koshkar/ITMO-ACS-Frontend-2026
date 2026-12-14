import assert from 'node:assert/strict'
import { once } from 'node:events'
import { before, after, test } from 'node:test'
import { createPinia, setActivePinia } from 'pinia'
import jsonServer from 'json-server'
import api from '../src/api/instance.js'
import { useNotesStore } from '../src/stores/notes.js'

let server
const first = { id: 1, flat: 'neva', name: 'У Невы', text: 'Вид на воду' }

before(async () => {
  const app = jsonServer.create()
  app.post('/api/unavailable/notes', (req, res) => res.sendStatus(503))
  app.use('/api', jsonServer.router({ notes: [first] }))
  server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  api.defaults.baseURL = `http://127.0.0.1:${server.address().port}/api`
})

after(() => server.close())

function newStore() {
  setActivePinia(createPinia())
  return useNotesStore()
}

test('Хранилище получает список заметок с сервера', async () => {
  const store = newStore()
  await store.loadNotes()
  assert.deepEqual(store.notes, [first])
})

test('Новая заметка остаётся первой после повторной загрузки', async () => {
  const store = newStore()
  await store.loadNotes()
  const draft = { flat: 'kirochnaya', name: 'Во дворе', text: 'Тихо' }
  await store.createNote(draft)
  assert.deepEqual(store.notes, [{ id: 2, ...draft }, first])

  const reopened = newStore()
  await reopened.loadNotes()
  assert.deepEqual(reopened.notes, store.notes)
})

test('Повторное нажатие убирает заметку из избранного', () => {
  const store = newStore()
  store.toggleFavorite(1)
  assert.deepEqual(store.favorites, [1])
  store.toggleFavorite(1)
  assert.deepEqual(store.favorites, [])
})

test('При ошибке API список не меняется', async () => {
  const store = newStore()
  store.notes = [first]
  const url = api.defaults.baseURL
  try {
    api.defaults.baseURL += '/unavailable'
    await assert.rejects(store.createNote({ name: 'Тест' }), { status: 503 })
    assert.deepEqual(store.notes, [first])
  } finally {
    api.defaults.baseURL = url
  }
})
