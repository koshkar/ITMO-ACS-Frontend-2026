import test from 'node:test'
import assert from 'node:assert/strict'
import { filterFlats, sortFlats } from '../client/src/catalog.js'
import { listingUnit } from '../client/src/format.js'
import { useRequest } from '../client/src/composables/useRequest.js'
import seed from '../api/seed.json' with { type: 'json' }

const flats = seed.flats
const ids = items => items.map(item => item.id)

test('Каталог учитывает район, тип и обе включительные границы цены', () => {
  const params = { place: 'Центральный', type: '2-комн.', min: '78000', max: '85000' }
  assert.deepEqual(ids(filterFlats(flats, params)), ['kirochnaya', 'rubinstein'])
  assert.deepEqual(ids(filterFlats(flats, { ...params, max: 80000 })), ['kirochnaya'])
})

test('Поиск по метро и пустая выдача при нулевом бюджете', () => {
  assert.deepEqual(ids(filterFlats(flats, { place: 'Чернышевская' })), ['kirochnaya'])
  assert.deepEqual(filterFlats(flats, { max: 0 }), [])
  assert.deepEqual(filterFlats(flats, { min: '', max: '' }), flats)
})

test('Сортировка сохраняет исходный порядок данных API', () => {
  const before = ids(flats)
  assert.equal(sortFlats(flats, 'cheap')[0].id, 'room')
  assert.equal(sortFlats(flats, 'expensive')[0].id, 'neva')
  assert.equal(sortFlats(flats, 'area')[0].id, 'neva')
  assert.deepEqual(ids(flats), before)
})

test('Счётчик согласует число и существительное', () => {
  assert.deepEqual([0, 1, 2, 11, 21].map(listingUnit),
    ['объявлений', 'объявление', 'объявления', 'объявлений', 'объявление'])
})

test('useRequest предотвращает двойную отправку и поддерживает повтор после ошибки', async () => {
  let calls = 0
  const { run, pending, data, error } = useRequest(async () => {
    if (++calls === 1) throw new Error('Нет соединения')
    return 'Готово'
  })
  const first = run()
  assert.equal(pending.value, true)
  await Promise.all([first, run()])
  assert.equal(calls, 1)
  assert.equal(error.value.message, 'Нет соединения')
  assert.equal(pending.value, false)
  await run()
  assert.equal(data.value, 'Готово')
  assert.equal(error.value, null)
})
