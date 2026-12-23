const assert = require('node:assert')
const { after, beforeEach, describe, test } = require('node:test')

const mongoose = require('mongoose')
const supertest = require('supertest')

const app = require('../app')
const User = require('../models/user')
const helper = require('./test_helper')

const api = supertest(app)

beforeEach(async () => {
  await helper.clearDatabase()
  const user = await helper.createUser('firstuser', 'first-pass')
  await helper.createBlogsFor(user)
})

after(() => mongoose.connection.close())

describe('listing users', () => {
  test('shows their blogs but no password hash', async () => {
    const { body } = await api.get('/api/users').expect(200)

    assert.strictEqual(body.length, 1)
    assert.strictEqual(body[0].passwordHash, undefined)
    assert.deepStrictEqual(
      body[0].blogs.map((blog) => blog.title),
      helper.initialBlogs.map((blog) => blog.title),
    )
  })
})

describe('creating a user', () => {
  test('works with a new username and stores only a hash', async () => {
    const newUser = { username: 'newuser', name: 'New User', password: 'new-pass' }
    const { body } = await api.post('/api/users').send(newUser).expect(201)
    const saved = await User.findById(body.id)

    assert.strictEqual(body.username, 'newuser')
    assert.strictEqual(body.passwordHash, undefined)
    assert.notStrictEqual(saved.passwordHash, newUser.password)
    assert.strictEqual((await helper.usersInDb()).length, 2)
  })

  const invalidUsers = [
    ['username is missing', { password: 'good-pass' }, /username is missing/],
    ['username is too short', { username: 'ab', password: 'good-pass' }, /username must be at least 3/],
    ['password is missing', { username: 'gooduser' }, /password must be at least 3/],
    ['password is too short', { username: 'gooduser', password: 'ab' }, /password must be at least 3/],
    ['username is taken', { username: 'firstuser', password: 'good-pass' }, /username must be unique/],
  ]

  for (const [reason, user, message] of invalidUsers) {
    test(`gives 400 when ${reason}`, async () => {
      const { body } = await api.post('/api/users').send(user).expect(400)

      assert.match(body.error, message)
      assert.strictEqual((await helper.usersInDb()).length, 1)
    })
  }
})

describe('logging in', () => {
  const login = (credentials) => api.post('/api/login').send(credentials)

  test('gives a token for the right password', async () => {
    const { body } = await login({
      username: 'firstuser',
      password: 'first-pass',
    }).expect(200)

    assert.ok(body.token)
    assert.strictEqual(body.username, 'firstuser')
  })

  test('gives 401 for a wrong password', async () => {
    await login({ username: 'firstuser', password: 'wrong' }).expect(401)
  })

  test('gives 401 for an unknown user', async () => {
    await login({ username: 'nobody', password: 'first-pass' }).expect(401)
  })

  test('does not accept a query object as username', async () => {
    await login({ username: { $ne: null }, password: 'first-pass' }).expect(400)
  })
})
