const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const {once} = require('node:events')
const createServer = require('./server.cjs')

async function start(file) {
  const server = createServer(file).listen(0, '127.0.0.1')
  await once(server, 'listening')
  return server
}

test('Жилфонд', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'zhilfond-'))
  const file = path.join(dir, 'test.json')
  fs.copyFileSync(path.join(__dirname, 'seed.json'), file)
  let server = await start(file)
  t.after(() => {
    server.close()
    fs.unlinkSync(file)
    fs.rmdirSync(dir)
  })

  async function request(route, status, token, body, method = body ? 'POST' : 'GET') {
    const headers = {'Content-Type': 'application/json'}
    if (token) headers.Authorization = 'Bearer ' + token
    const response = await fetch('http://127.0.0.1:' + server.address().port + '/api/' + route, {
      method, headers, body: JSON.stringify(body)
    })
    const data = await response.text()
    assert.equal(response.status, status, route + ' — ' + data.slice(0, 100))
    if (response.ok && data) return JSON.parse(data)
  }

  await t.test('Каталог, фильтры и отдельное объявление', async () => {
    assert.equal((await request('flats', 200)).length, 9)
    const result = await request('flats?type=2-комн.&price_lte=80000', 200)
    assert.deepEqual(result.map(item => item.id), ['kirochnaya'])
    assert.equal((await request('flats/kirochnaya', 200)).price, 78000)
    await request('flats/missing', 404)
  })

  await t.test('Личные данные доступны только после входа', async () => {
    for (const route of ['me', 'favorites', 'messages', 'rentals']) {
      await request(route, 401)
    }
    await request('users', 404)
    await request('db', 404)
  })

  const credentials = {email: 'guest@example.test', password: 'test-password'}
  const {accessToken: guest} = await request('register', 201, null, {...credentials, name: 'Ирина'})
  const {accessToken: demo} = await request('login', 200, null, {email: 'demo@example.test', password: 'demo-flat'})

  await t.test('Вход и регистрация', async () => {
    const profile = await request('me', 200, guest)
    assert.equal(profile.name, 'Ирина')
    assert.ok(!('password' in profile))
    await request('register', 400, null, {...credentials, name: 'Ирина'})
    await request('login', 400, null, {...credentials, password: 'another-password'})
    assert.equal((await request('login', 200, null, credentials)).user.id, profile.id)
    assert.equal((await request('rentals', 200, demo)).length, 3)
    assert.deepEqual(await request('rentals', 200, guest), [])
  })

  await t.test('Избранное не дублируется и разделено по пользователям', async () => {
    const body = {flatId: 'room'}
    await request('favorites', 201, guest, body)
    await request('favorites', 200, guest, body)
    await request('favorites/room', 204, demo, undefined, 'DELETE')
    assert.equal((await request('favorites', 200, guest)).length, 1)
    assert.deepEqual(await request('favorites', 200, demo), [])
    await request('favorites/room', 204, guest, undefined, 'DELETE')
    assert.deepEqual(await request('favorites', 200, guest), [])
  })

  await t.test('Переписка сохраняется после перезапуска сервера', async () => {
    const body = {flatId: 'room', text: 'Добрый день!'}
    await request('messages', 400, guest, {...body, text: ' '})
    await request('messages', 404, guest, {...body, flatId: 'missing'})
    await request('messages', 201, guest, body)
    await new Promise(resolve => server.close(resolve))
    server = await start(file)
    const own = await request('messages', 200, guest)
    assert.equal(own.length, 1)
    assert.equal(own[0].text, body.text)
    assert.equal((await request('messages', 200, demo)).length, 4)
  })
})
