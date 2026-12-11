const express = require('express')
const app = express()
const cors = require('cors')
require('dotenv').config()

app.use(cors())
app.use(express.static('public'))
app.use(express.urlencoded({ extended: false }))
app.use(express.json())

app.get('/', (req, res) => {
  res.sendFile(__dirname + '/views/index.html')
});

// In-memory store (no database needed)
const crypto = require('crypto')
const users = [] // { username, _id, log: [{ description, duration, date: Date }] }

const findUser = (id) => users.find((u) => u._id === id)

// Create a user
app.post('/api/users', (req, res) => {
  const username = req.body.username
  if (!username) return res.json({ error: 'username is required' })
  const user = { username, _id: crypto.randomBytes(12).toString('hex'), log: [] }
  users.push(user)
  res.json({ username: user.username, _id: user._id })
})

// List all users
app.get('/api/users', (req, res) => {
  res.json(users.map((u) => ({ username: u.username, _id: u._id })))
})

// Add an exercise
app.post('/api/users/:_id/exercises', (req, res) => {
  const user = findUser(req.params._id)
  if (!user) return res.json({ error: 'unknown userId' })

  const { description, duration, date } = req.body
  if (!description || !duration) {
    return res.json({ error: 'description and duration are required' })
  }
  const dur = Number(duration)
  if (isNaN(dur)) return res.json({ error: 'duration must be a number' })

  let when = date ? new Date(date) : new Date()
  if (isNaN(when.getTime())) when = new Date()

  user.log.push({ description, duration: dur, date: when })
  res.json({
    username: user.username,
    description,
    duration: dur,
    date: when.toDateString(),
    _id: user._id,
  })
})

// Get exercise log, with optional from, to, limit
app.get('/api/users/:_id/logs', (req, res) => {
  const user = findUser(req.params._id)
  if (!user) return res.json({ error: 'unknown userId' })

  const { from, to, limit } = req.query
  let log = user.log

  if (from) {
    const f = new Date(from)
    if (!isNaN(f.getTime())) log = log.filter((e) => e.date >= f)
  }
  if (to) {
    const t = new Date(to)
    if (!isNaN(t.getTime())) log = log.filter((e) => e.date <= t)
  }
  if (limit && !isNaN(parseInt(limit))) log = log.slice(0, parseInt(limit))

  res.json({
    username: user.username,
    count: log.length,
    _id: user._id,
    log: log.map((e) => ({
      description: e.description,
      duration: e.duration,
      date: e.date.toDateString(),
    })),
  })
})





const listener = app.listen(process.env.PORT || 3000, () => {
  console.log('Your app is listening on port ' + listener.address().port)
})
