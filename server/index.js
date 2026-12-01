import { fileURLToPath } from 'node:url'
import express from 'express'
import session from 'express-session'
import MongoStore from 'connect-mongo'
import { rateLimit } from 'express-rate-limit'
import helmet from 'helmet'
import mongoose from 'mongoose'
import { Admin, Inquiry } from './models.js'
import { checkPassword } from './password.js'
import { statuses, validateInquiry } from '../shared/inquiries.js'

const { MONGODB_URI, SESSION_SECRET, NODE_ENV, PORT = '3001', APP_ORIGIN, TRUST_PROXY } = process.env
const production = NODE_ENV === 'production'
if (!MONGODB_URI || !SESSION_SECRET || SESSION_SECRET.length < 32 || (production && !APP_ORIGIN)) {
  throw new Error('Set MONGODB_URI and a SESSION_SECRET of 32 or more characters. Production also requires APP_ORIGIN.')
}
await mongoose.connect(MONGODB_URI)
const app = express()
const origin = new URL(APP_ORIGIN || 'http://localhost:5173').origin
const sessionName = 'webora.sid'
if (TRUST_PROXY === '1') app.set('trust proxy', 1)
app.use(helmet(production ? {} : { contentSecurityPolicy: false, strictTransportSecurity: false }))
app.use('/api', express.json({ limit: '20kb' }))
app.use('/api', (req, res, next) => {
  if (['POST', 'PATCH'].includes(req.method) && req.get('origin') && req.get('origin') !== origin) {
    return res.status(403).json({ message: 'This request came from an unexpected origin.' })
  }
  next()
})

const limiter = (limit, message) => rateLimit({
  windowMs: 15 * 60 * 1000, limit, standardHeaders: 'draft-8', legacyHeaders: false, message: { message }
})
app.post('/api/inquiries', limiter(12, 'Too many submissions. Please try again later.'), async (req, res) => {
  const { values, errors } = validateInquiry(req.body)
  if (Object.keys(errors).length) return res.status(422).json({ message: 'Check the highlighted fields.', errors })
  await Inquiry.create(values)
  res.status(201).json({ message: 'Thanks. Your inquiry was sent.' })
})

const admin = express.Router()
const cookie = { httpOnly: true, sameSite: 'lax', secure: production, path: '/api/admin' }
admin.use((req, res, next) => {
  res.set('Cache-Control', 'no-store')
  next()
})
admin.use(session({
  name: sessionName,
  secret: SESSION_SECRET,
  store: MongoStore.create({ client: mongoose.connection.getClient() }),
  resave: false,
  saveUninitialized: false,
  cookie: { ...cookie, maxAge: 8 * 60 * 60 * 1000 }
}))
admin.post('/login', limiter(10, 'Too many login attempts. Please try again later.'), async (req, res) => {
  const { email, password } = req.body ?? {}
  if (typeof email !== 'string' || email.length > 254 || typeof password !== 'string' || password.length > 128) {
    return res.status(400).json({ message: 'Enter your email and password.' })
  }
  const account = await Admin.findOne({ email: email.trim().toLowerCase() })
  if (!(await checkPassword(password, account?.passwordHash))) {
    return res.status(401).json({ message: 'The email or password is incorrect.' })
  }
  await new Promise((resolve, reject) => req.session.regenerate(error => error ? reject(error) : resolve()))
  req.session.adminId = String(account._id)
  await new Promise((resolve, reject) => req.session.save(error => error ? reject(error) : resolve()))
  res.json({ email: account.email })
})
admin.use(async (req, res, next) => {
  const account = req.session.adminId && await Admin.findById(req.session.adminId).select('email')
  if (!account) return res.status(401).json({ message: 'Sign in to continue.' })
  req.admin = account
  next()
})
admin.get('/session', (req, res) => res.json({ email: req.admin.email }))
admin.post('/logout', async (req, res) => {
  await new Promise((resolve, reject) => req.session.destroy(error => error ? reject(error) : resolve()))
  res.clearCookie(sessionName, cookie).sendStatus(204)
})
admin.get('/inquiries', async (req, res) => {
  const { status, page = '1' } = req.query
  if ((status !== undefined && !statuses.includes(status)) || typeof page !== 'string' || !/^\d{1,5}$/.test(page) || Number(page) < 1) {
    return res.status(400).json({ message: 'Choose a valid status and page.' })
  }
  const filter = status ? { status } : {}
  const rows = await Inquiry.find(filter).sort({ createdAt: -1, _id: -1 }).skip((Number(page) - 1) * 20).limit(21).lean()
  res.json({ inquiries: rows.slice(0, 20), hasNext: rows.length > 20 })
})
admin.patch('/inquiries/:id', async (req, res) => {
  if (!mongoose.isObjectIdOrHexString(req.params.id) || !statuses.includes(req.body?.status)) {
    return res.status(400).json({ message: 'Choose a valid inquiry and status.' })
  }
  const inquiry = await Inquiry.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true, runValidators: true })
  if (!inquiry) return res.status(404).json({ message: 'Inquiry not found.' })
  res.json(inquiry)
})
app.use('/api/admin', admin)
app.use('/api', (_req, res) => res.status(404).json({ message: 'Endpoint not found.' }))

const dist = fileURLToPath(new URL('../client/dist', import.meta.url))
app.use(express.static(dist))
app.get('/{*path}', (_req, res, next) => {
  res.sendFile('index.html', { root: dist }, error => {
    if (!error) return
    if (error.status === 404) return res.status(404).send('Start Vite for development or build the frontend.')
    next(error)
  })
})
app.use((error, _req, res, next) => {
  if (res.headersSent) return next(error)
  if (error.type === 'entity.parse.failed') return res.status(400).json({ message: 'Send a valid JSON request.' })
  if (error.type === 'entity.too.large') return res.status(413).json({ message: 'This request is too large.' })
  console.error('Request failed:', error.name)
  res.status(500).json({ message: 'Something went wrong. Please try again.' })
})
app.listen(Number(PORT), () => console.log('Webora API listening on port ' + PORT))
