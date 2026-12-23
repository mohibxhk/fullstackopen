const jwt = require('jsonwebtoken')

const User = require('../models/user')
const config = require('./config')
const logger = require('./logger')

const tokenExtractor = (request, response, next) => {
  const [scheme, token] = (request.get('authorization') ?? '').split(' ')

  request.token = scheme.toLowerCase() === 'bearer' && token ? token : null
  next()
}

const userExtractor = async (request, response, next) => {
  if (!request.token) {
    return response.status(401).json({ error: 'token missing' })
  }

  // throws when the token is invalid or too old, errorHandler takes care of it
  const { id } = jwt.verify(request.token, config.SECRET)
  const user = await User.findById(id)

  if (!user) {
    return response.status(401).json({ error: 'user of the token not found' })
  }

  request.user = user
  next()
}

const unknownEndpoint = (request, response) => {
  response.status(404).json({ error: 'unknown endpoint' })
}

const errorHandler = (error, request, response, next) => {
  if (response.headersSent) {
    return next(error)
  }

  const send = (status, message) =>
    response.status(status).json({ error: message })

  if (error.name === 'CastError') {
    return send(400, 'malformatted id')
  }
  if (error.name === 'ValidationError') {
    const messages = Object.values(error.errors).map((e) => e.message)
    return send(400, messages.join(', '))
  }
  if (error.code === 11000) {
    return send(400, 'username must be unique')
  }
  if (error.name === 'TokenExpiredError') {
    return send(401, 'token expired')
  }
  if (error.name === 'JsonWebTokenError') {
    return send(401, 'token invalid')
  }
  if (error.type === 'entity.parse.failed') {
    return send(400, 'request body is not valid JSON')
  }

  logger.error(error.message)
  send(500, 'something went wrong on the server')
}

module.exports = { tokenExtractor, userExtractor, unknownEndpoint, errorHandler }
