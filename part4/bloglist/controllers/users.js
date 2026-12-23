const bcrypt = require('bcrypt')
const usersRouter = require('express').Router()

const User = require('../models/user')

const SALT_ROUNDS = 10

usersRouter.get('/', async (request, response) => {
  const users = await User.find({}).populate('blogs', {
    title: 1,
    author: 1,
    url: 1,
  })
  response.json(users)
})

usersRouter.post('/', async (request, response) => {
  const { username, name, password } = request.body ?? {}

  // only the hash reaches the database, so the length has to be checked here
  if (typeof password !== 'string' || password.length < 3) {
    return response
      .status(400)
      .json({ error: 'password must be at least 3 characters long' })
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS)
  const user = await new User({ username, name, passwordHash }).save()

  response.status(201).json(user)
})

module.exports = usersRouter
