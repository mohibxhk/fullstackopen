const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const loginRouter = require('express').Router()

const User = require('../models/user')
const config = require('../utils/config')

loginRouter.post('/', async (request, response) => {
  const { username, password } = request.body ?? {}

  // plain text only, an object here could work as a database query
  if (typeof username !== 'string' || typeof password !== 'string') {
    return response
      .status(400)
      .json({ error: 'username and password are needed' })
  }

  const user = await User.findOne({ username })
  const passwordOk =
    user !== null && (await bcrypt.compare(password, user.passwordHash))

  if (!passwordOk) {
    return response.status(401).json({ error: 'invalid username or password' })
  }

  const token = jwt.sign(
    { username: user.username, id: user._id.toString() },
    config.SECRET,
    { expiresIn: '1h' },
  )

  response.json({ token, username: user.username, name: user.name })
})

module.exports = loginRouter
