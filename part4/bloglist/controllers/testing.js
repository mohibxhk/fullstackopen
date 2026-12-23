const testingRouter = require('express').Router()

const Blog = require('../models/blog')
const User = require('../models/user')

// app.js adds this router only in test mode, and config.js makes sure
// that test mode can only open a database whose name starts with "test"
testingRouter.post('/reset', async (request, response) => {
  await Blog.deleteMany({})
  await User.deleteMany({})

  response.status(204).end()
})

module.exports = testingRouter
