const fs = require('node:fs')
const path = require('node:path')
const jsonServer = require('json-server')
const auth = require('json-server-auth')

function createServer(database) {
  const app = jsonServer.create()
  const router = jsonServer.router(database)
  app.db = router.db
  app.use(jsonServer.defaults({static: path.join(__dirname, 'public'), noCors: true, logger: false}))
  app.use('/api', jsonServer.bodyParser, prepareRequest, auth, scopeToUser, router)
  return app
}

function prepareRequest(req, res, next) {
  const {method, path, body} = req
  if (method === 'POST' && ['/register', '/login'].includes(path)) {
    const {email, password, name} = body
    if (typeof email !== 'string' || typeof password !== 'string' || password.length < 6) {
      return res.status(400).json('Проверьте почту и пароль.')
    }
    req.body = {email: email.trim().toLowerCase(), password}
    if (path === '/register') {
      if (typeof name !== 'string' || !name.trim() || name.trim().length > 45) {
        return res.status(400).json('Укажите имя до 45 символов.')
      }
      req.body.name = name.trim()
    }
    return next()
  }

  if (method === 'GET' && /^\/flats(\/[a-z-]+)?$/.test(path)) {
    const filters = ['id', 'district', 'metro', 'type', 'price_gte', 'price_lte']
    req.query = Object.fromEntries(filters.filter(key => typeof req.query[key] === 'string')
      .map(key => [key, req.query[key]]))
    return next()
  }

  const read = method === 'GET' && ['/me', '/favorites', '/rentals', '/messages'].includes(path)
  const add = method === 'POST' && ['/favorites', '/messages'].includes(path)
  const remove = method === 'DELETE' && /^\/favorites\/[a-z-]+$/.test(path)
  if (!read && !add && !remove) return res.sendStatus(404)

  // Правило 660 в json-server-auth требует действующий токен.
  req.url = '/660' + path
  next()
}

function scopeToUser(req, res, next) {
  if (!req.claims) return next()
  const userId = Number(req.claims.sub)
  const db = req.app.db
  const user = db.get('users').find({id: userId}).value()
  if (!user || user.email !== req.claims.email) return res.sendStatus(401)
  if (req.path === '/me') {
    return res.json({id: user.id, name: user.name, email: user.email})
  }

  req.query = {userId: String(userId)}
  if (req.method === 'GET') return next()

  const favorites = db.get('favorites')
  if (req.method === 'DELETE') {
    const flatId = req.path.split('/').pop()
    favorites.remove({userId, flatId}).write()
    return res.sendStatus(204)
  }

  const {flatId, text} = req.body
  if (typeof flatId !== 'string' || !db.get('flats').find({id: flatId}).value()) {
    return res.status(404).json('Объявление не найдено.')
  }
  if (req.path === '/favorites') {
    const saved = favorites.find({userId, flatId}).value()
    if (saved) return res.json(saved)
    req.body = {userId, flatId}
  } else {
    if (typeof text !== 'string' || !text.trim() || text.length > 1000) {
      return res.status(400).json('Введите сообщение до 1000 символов.')
    }
    req.body = {userId, flatId, text: text.trim(), mine: true}
  }
  next()
}

if (require.main === module) {
  const file = path.join(__dirname, 'db.json')
  if (!fs.existsSync(file)) fs.copyFileSync(path.join(__dirname, 'seed.json'), file)
  const port = Number(process.env.PORT || 5175)
  createServer(file).listen(port, '127.0.0.1', () => {
    console.log('Жилфонд — http://127.0.0.1:' + port)
  })
}

module.exports = createServer
